#!/usr/bin/env node
// Generates every plugin, skill, manifest and marketplace from catalog/*.mjs.
//   node scripts/build.mjs          write generated files
//   node scripts/build.mjs --check  validate the catalog and fail if generated files are stale
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { renderSkill, renderPluginReadme, renderGeminiContext, renderCatalogDoc } from "./templates.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = process.argv.includes("--check");

export const MARKETPLACE = {
  name: "work-iq-cases",
  displayName: "Work IQ Cases",
  owner: { name: "Work IQ Cases contributors", url: "https://github.com/tolgaki/work-iq-cases" },
  repository: "https://github.com/tolgaki/work-iq-cases",
  description:
    "Role-based plugins for Finance, Sales, Service, Legal, Executives and Marketing. Each skill is grounded in Microsoft 365 work data through Work IQ.",
  version: "1.0.0",
  license: "MIT",
};

const AGENT_PLUGINS_SCHEMA = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";
const AGENT_PLUGINS_MCP_SCHEMA = "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json";
const WORKIQ_STDIO = { command: "npx", args: ["-y", "@microsoft/workiq@latest", "mcp"] };

const NAME_RE = /^[a-z0-9](?:[a-z0-9]|-(?!-))*[a-z0-9]$/;
const REQUIRED_SKILL_FIELDS = ["name", "title", "summary", "description", "inputs", "workiq", "steps", "output", "examples"];
const WORKIQ_TOOLS = new Set([
  "ask", "retrieve", "list_agents", "fetch", "fetch_blob", "search_paths", "discover", "get_schema",
  "call_function", "do_action", "create_entity", "update_entity", "delete_entity", "run_recipe",
]);
// Tools that change Microsoft 365 data. Skills may only use them behind an explicit approval step.
const WRITE_TOOLS = new Set(["do_action", "create_entity", "update_entity", "delete_entity"]);

async function loadCatalog() {
  const dir = join(ROOT, "catalog");
  const files = readdirSync(dir).filter((f) => f.endsWith(".mjs")).sort();
  const verticals = [];
  for (const f of files) {
    const mod = await import(pathToFileURL(join(dir, f)).href);
    verticals.push(mod.default);
  }
  return verticals.sort((a, b) => a.order - b.order);
}

function validate(verticals) {
  const errors = [];
  const seenSkills = new Map();
  const seenPlugins = new Set();
  for (const v of verticals) {
    const where = `catalog/${v.id}`;
    for (const k of ["id", "order", "vertical", "plugin", "displayName", "tagline", "description", "persona", "skills", "defaultPrompts"]) {
      if (v[k] === undefined) errors.push(`${where}: missing "${k}"`);
    }
    if (!NAME_RE.test(v.plugin ?? "") || v.plugin.length > 64) errors.push(`${where}: invalid plugin name "${v.plugin}"`);
    if (seenPlugins.has(v.plugin)) errors.push(`${where}: duplicate plugin "${v.plugin}"`);
    seenPlugins.add(v.plugin);
    if ((v.description ?? "").length > 1024) errors.push(`${where}: plugin description exceeds 1024 characters`);
    if (!v.skills?.some((s) => s.scenario)) errors.push(`${where}: no skills map to a source scenario`);
    for (const s of v.skills ?? []) {
      const sw = `${where}/${s.name ?? "?"}`;
      for (const k of REQUIRED_SKILL_FIELDS) {
        if (s[k] === undefined || (Array.isArray(s[k]) && s[k].length === 0)) errors.push(`${sw}: missing "${k}"`);
      }
      if (!NAME_RE.test(s.name ?? "") || s.name.length > 64) errors.push(`${sw}: invalid skill name`);
      if (seenSkills.has(s.name)) errors.push(`${sw}: skill name also used in ${seenSkills.get(s.name)}`);
      seenSkills.set(s.name, v.id);
      if ((s.description ?? "").length > 1024) errors.push(`${sw}: description exceeds 1024 characters (${s.description.length})`);
      if ((s.description ?? "").length < 120) errors.push(`${sw}: description is too short to route reliably`);
      if (/[<>]/.test(s.description ?? "")) errors.push(`${sw}: description must not contain angle brackets`);
      for (const w of s.workiq ?? []) {
        if (!WORKIQ_TOOLS.has(w.tool)) errors.push(`${sw}: unknown Work IQ tool "${w.tool}"`);
        if (!w.use) errors.push(`${sw}: Work IQ step for "${w.tool}" needs "use"`);
        if (WRITE_TOOLS.has(w.tool) && !w.approval) {
          errors.push(`${sw}: write tool "${w.tool}" must set approval: true (proposes, never acts unilaterally)`);
        }
      }
      if (!(s.workiq ?? []).some((w) => w.tool === "ask" || w.tool === "retrieve")) {
        errors.push(`${sw}: must ground with Work IQ "ask" or "retrieve"`);
      }
    }
  }
  return errors;
}

const json = (o) => JSON.stringify(o, null, 2) + "\n";

function pluginFiles(v) {
  const base = `plugins/${v.plugin}`;
  const files = {};
  const version = v.version ?? MARKETPLACE.version;
  const keywords = ["work-iq", "microsoft-365", v.id, ...(v.keywords ?? [])];
  const author = { name: MARKETPLACE.owner.name, url: MARKETPLACE.owner.url };
  const homepage = `${MARKETPLACE.repository}/tree/main/${base}`;

  // Agent Plugins 1.0: GitHub Copilot CLI, VS Code, ChatGPT and Codex.
  files[`${base}/plugin.json`] = json({
    $schema: AGENT_PLUGINS_SCHEMA,
    name: v.plugin,
    version,
    description: v.description,
    author,
    homepage,
    repository: MARKETPLACE.repository,
    license: MARKETPLACE.license,
    keywords,
    extensions: {
      "com.openai": {
        interface: {
          displayName: v.displayName,
          shortDescription: v.tagline,
          longDescription: v.description,
          developerName: MARKETPLACE.owner.name,
          category: "Productivity",
          capabilities: ["Read"],
          websiteURL: homepage,
          defaultPrompt: v.defaultPrompts.slice(0, 3),
        },
      },
    },
  });
  files[`${base}/mcp.json`] = json({
    $schema: AGENT_PLUGINS_MCP_SCHEMA,
    mcpServers: { workiq: { type: "stdio", ...WORKIQ_STDIO } },
  });

  // Claude Code.
  files[`${base}/.claude-plugin/plugin.json`] = json({
    name: v.plugin,
    version,
    description: v.description,
    author,
    homepage,
    repository: MARKETPLACE.repository,
    license: MARKETPLACE.license,
    keywords,
  });
  files[`${base}/.mcp.json`] = json({ mcpServers: { workiq: { ...WORKIQ_STDIO } } });

  // Gemini CLI extension.
  files[`${base}/gemini-extension.json`] = json({
    name: v.plugin,
    version,
    description: v.description,
    contextFileName: "GEMINI.md",
    mcpServers: { workiq: { ...WORKIQ_STDIO } },
  });
  files[`${base}/GEMINI.md`] = renderGeminiContext(v);

  files[`${base}/README.md`] = renderPluginReadme(v, MARKETPLACE);
  for (const s of v.skills) files[`${base}/skills/${s.name}/SKILL.md`] = renderSkill(v, s);
  return files;
}

function marketplaceFiles(verticals) {
  const files = {};
  const entries = verticals.map((v) => ({
    name: v.plugin,
    description: v.description,
    version: v.version ?? MARKETPLACE.version,
    source: `./plugins/${v.plugin}`,
  }));
  const common = {
    name: MARKETPLACE.name,
    owner: MARKETPLACE.owner,
    metadata: { description: MARKETPLACE.description, version: MARKETPLACE.version },
  };
  // GitHub Copilot CLI.
  files[".github/plugin/marketplace.json"] = json({
    ...common,
    plugins: verticals.map((v, i) => ({
      ...entries[i],
      skills: v.skills.map((s) => `./plugins/${v.plugin}/skills/${s.name}`),
    })),
  });
  // Claude Code (Copilot CLI and the ChatGPT desktop app also read this location).
  files[".claude-plugin/marketplace.json"] = json({
    ...common,
    plugins: entries.map((e) => ({ ...e, category: "productivity", homepage: `${MARKETPLACE.repository}/tree/main/plugins/${e.name}` })),
  });
  // ChatGPT desktop app and Codex.
  files[".agents/plugins/marketplace.json"] = json({
    name: MARKETPLACE.name,
    interface: { displayName: MARKETPLACE.displayName },
    plugins: verticals.map((v) => ({
      name: v.plugin,
      source: { source: "local", path: `./plugins/${v.plugin}` },
      policy: { installation: "AVAILABLE", authentication: "ON_INSTALL" },
      category: "Productivity",
    })),
  });
  files["docs/skills-catalog.md"] = renderCatalogDoc(verticals, MARKETPLACE);
  return files;
}

function listFiles(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...listFiles(p));
    else out.push(relative(ROOT, p));
  }
  return out;
}

async function main() {
  const verticals = await loadCatalog();
  const errors = validate(verticals);
  if (errors.length) {
    console.error(`Catalog validation failed (${errors.length}):\n  ` + errors.join("\n  "));
    process.exit(1);
  }
  const files = marketplaceFiles(verticals);
  for (const v of verticals) Object.assign(files, pluginFiles(v));

  const expected = new Set(Object.keys(files));
  const strays = listFiles(join(ROOT, "plugins")).filter((p) => !expected.has(p));

  if (CHECK) {
    const stale = Object.entries(files)
      .filter(([p, c]) => !existsSync(join(ROOT, p)) || readFileSync(join(ROOT, p), "utf8") !== c)
      .map(([p]) => p);
    if (stale.length || strays.length) {
      console.error("Generated files are out of date. Run: node scripts/build.mjs");
      for (const p of stale) console.error(`  stale: ${p}`);
      for (const p of strays) console.error(`  stray: ${p}`);
      process.exit(1);
    }
  } else {
    for (const p of strays) rmSync(join(ROOT, p));
    for (const [p, c] of Object.entries(files)) {
      mkdirSync(dirname(join(ROOT, p)), { recursive: true });
      writeFileSync(join(ROOT, p), c);
    }
  }
  const skillCount = verticals.reduce((n, v) => n + v.skills.length, 0);
  const scenarioCount = verticals.reduce((n, v) => n + v.skills.filter((s) => s.scenario).length, 0);
  console.log(
    `${CHECK ? "OK" : "Generated"}: ${verticals.length} plugins, ${skillCount} skills ` +
      `(${scenarioCount} from scenarios, ${skillCount - scenarioCount} added), ${expected.size} files.`,
  );
}

main();
