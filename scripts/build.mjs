#!/usr/bin/env node
// Generates every plugin, skill, manifest and marketplace from catalog/*.mjs.
//   node scripts/build.mjs          write generated files
//   node scripts/build.mjs --check  validate the catalog and fail if generated files are stale
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, rmdirSync, realpathSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { renderSkill, renderPluginReadme, renderGeminiContext, renderCatalogDoc, WRITE_EFFECTS } from "./templates.mjs";
import { evidenceReads, renderRecipe } from "./recipes.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = process.argv.includes("--check");

export const MARKETPLACE = {
  name: "work-iq-business-skills",
  displayName: "Work IQ Business Skills",
  owner: { name: "Work IQ Business Skills contributors", url: "https://github.com/tolgaki/work-iq-business-skills" },
  repository: "https://github.com/tolgaki/work-iq-business-skills",
  description:
    "Role-based plugins for Finance, Sales, Service, Legal, Executives and Marketing. Each skill is grounded in Microsoft 365 work data through Work IQ.",
  version: "1.3.0",
  license: "MIT",
};

const AGENT_PLUGINS_SCHEMA = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";
const AGENT_PLUGINS_MCP_SCHEMA = "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json";
const WORKIQ_STDIO = { command: "npx", args: ["-y", "@microsoft/workiq@1.0.1", "mcp"] };

const NAME_RE = /^[a-z0-9](?:[a-z0-9]|-(?!-))*[a-z0-9]$/;
const REQUIRED_SKILL_FIELDS = ["name", "title", "summary", "description", "inputs", "workiqValue", "workiq", "steps", "output", "examples"];
// Tools documented in the Work IQ MCP tool reference.
// https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/mcp/tool-reference
const WORKIQ_TOOLS = new Set([
  "ask", "retrieve", "list_agents", "fetch", "search_paths", "get_schema", "discover",
  "call_function", "do_action", "create_entity", "update_entity", "delete_entity",
]);
// getSchedule is a fixed read-only operation, not a general do_action exemption.
WORKIQ_TOOLS.add("getSchedule");
const BANNED_TOOLS = {
  fetch_blob: "raw Base64 bytes are not verified text; use a supported content reader",
  run_recipe: "use the generated read-only recipe instead of arbitrary recipe code",
};
// Tools that change Microsoft 365 data. Skills may only use them behind an explicit approval step.
const WRITE_TOOLS = new Set(["do_action", "create_entity", "update_entity", "delete_entity"]);
const PRIVATE_EFFECTS = new Set(["saves-mail-draft", "creates-private-item"]);
// Graph path prefixes Work IQ allows by default.
const ALLOWED_PATH_RE = /^\/(me|users|sites)(\/|$)/;

export async function loadCatalog() {
  const dir = join(ROOT, "catalog");
  const files = readdirSync(dir).filter((f) => f.endsWith(".mjs")).sort();
  const verticals = [];
  for (const f of files) {
    const mod = await import(pathToFileURL(join(dir, f)).href);
    verticals.push(mod.default);
  }
  return verticals.sort((a, b) => a.order - b.order);
}

export function validate(verticals) {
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
    // Every source scenario must map to exactly one skill, and every scenario label must come from the list.
    if (!Array.isArray(v.scenarios) || v.scenarios.length === 0) errors.push(`${where}: missing "scenarios" list`);
    for (const sc of v.scenarios ?? []) {
      const n = (v.skills ?? []).filter((s) => s.scenario === sc).length;
      if (n !== 1) errors.push(`${where}: scenario "${sc}" is covered by ${n} skills (expected exactly 1)`);
    }
    for (const s of v.skills ?? []) {
      if (s.scenario !== undefined && !(v.scenarios ?? []).includes(s.scenario)) {
        errors.push(`${where}/${s.name}: scenario "${s.scenario}" is not in the vertical's scenarios list`);
      }
    }
    for (const s of v.skills ?? []) {
      const sw = `${where}/${s.name ?? "?"}`;
      if (s.outcome !== undefined || s.exampleInput !== undefined) {
        if (!s.outcome?.trim() || !s.exampleInput?.complete || !s.exampleInput.sources?.length) {
          errors.push(`${sw}: an outcome check requires instructions and a complete example with sources`);
        }
      }
      try {
        evidenceReads(s.evidence);
      } catch (error) {
        errors.push(`${sw}: ${error.message}`);
      }
      if (typeof s.check !== "string" || !s.check.trim()) errors.push(`${sw}: missing domain check`);
      if (typeof s.sample !== "string" || !s.sample.trim() || /[|\r\n]/.test(s.sample)) errors.push(`${sw}: expected a one-line fictional result without table delimiters`);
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
        const text = `${w.use ?? ""} ${w.example ?? ""}`;
        if (BANNED_TOOLS[w.tool]) errors.push(`${sw}: do not use "${w.tool}": ${BANNED_TOOLS[w.tool]}`);
        else if (!WORKIQ_TOOLS.has(w.tool)) errors.push(`${sw}: unknown Work IQ tool "${w.tool}"`);
        if (!w.use) errors.push(`${sw}: Work IQ step for "${w.tool}" needs "use"`);
        if (WRITE_TOOLS.has(w.tool)) {
          if (w.approval !== true) errors.push(`${sw}: write tool "${w.tool}" must set approval: true (proposes, never acts unilaterally)`);
          if (!WRITE_EFFECTS[w.effect]) errors.push(`${sw}: write tool "${w.tool}" needs effect: one of ${Object.keys(WRITE_EFFECTS).join(", ")}`);
          if (w.effect && !PRIVATE_EFFECTS.has(w.effect) && /draft/i.test(text)) {
            errors.push(`${sw}: "${w.tool}" has effect "${w.effect}" but calls it a draft; describe the real effect`);
          }
          if (/\/(sendMail|send|reply|replyAll|forward)\b/.test(w.example ?? "") && w.effect !== "sends-mail") {
            errors.push(`${sw}: "${w.example}" sends mail immediately, so effect must be "sends-mail"`);
          }
          if (/\b(channel|post(s|ed|ing)?|chat messages?)\b/i.test(text) && w.effect !== "publishes") {
            errors.push(`${sw}: "${w.tool}" writes to a channel or chat, so effect must be "publishes"`);
          }
          const isEvent = /\/events\b/.test(w.example ?? "") || (/\b(meeting|event|invite)\b/i.test(text) && !/\/messages\b/.test(w.example ?? ""));
          if (isEvent && /\b(invit\w*|attendees?|participants)\b/i.test(text) && !/without attendees|no attendees/i.test(text) && w.effect !== "sends-invitations") {
            errors.push(`${sw}: "${w.tool}" creates a meeting with attendees, so effect must be "sends-invitations"`);
          }
        } else if (w.approval !== undefined || w.effect !== undefined) {
          errors.push(`${sw}: read tool "${w.tool}" must not set approval or effect`);
        }
        if (w.tool === "create_entity" && /\.(docx|xlsx|pptx)\b/i.test(text)) {
          errors.push(`${sw}: create_entity cannot write Office file content; return the text or use the host's document tool`);
        }
        if (["fetch", "call_function"].includes(w.tool) && /^\//.test(w.example ?? "") && !ALLOWED_PATH_RE.test(w.example)) {
          errors.push(`${sw}: "${w.example}" is outside Work IQ's default allowed paths (/me, /users, /sites)`);
        }
      }
      if (!(s.workiq ?? []).some((w) => w.tool === "ask" || w.tool === "retrieve")) {
        errors.push(`${sw}: must ground with Work IQ "ask" or "retrieve"`);
      }
    }
  }
  // Cross-references must name real skills.
  const all = new Set(verticals.flatMap((v) => (v.skills ?? []).map((s) => s.name)));
  for (const v of verticals) {
    for (const s of v.skills ?? []) {
      for (const r of s.related ?? []) if (!all.has(r)) errors.push(`catalog/${v.id}/${s.name}: related skill "${r}" does not exist`);
      for (const m of (s.notFor ?? "").matchAll(/`([a-z0-9-]+)`/g)) {
        if (!all.has(m[1])) errors.push(`catalog/${v.id}/${s.name}: notFor names unknown skill "${m[1]}"`);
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
  const keywords = [...new Set(["work-iq", "microsoft-365", v.id, ...(v.keywords ?? [])])];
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
          capabilities: v.skills.some((s) => s.workiq.some((w) => WRITE_TOOLS.has(w.tool))) ? ["Read", "Write"] : ["Read"],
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
  files[`${base}/LICENSE`] = readFileSync(join(ROOT, "LICENSE"), "utf8").replaceAll("\r\n", "\n");
  for (const s of v.skills) {
    const dir = `${base}/skills/${s.name}`;
    files[`${dir}/SKILL.md`] = renderSkill(v, s);
    files[`${dir}/references/evidence.wiqr`] = renderRecipe(s);
    if (s.outcome) {
      for (const [name, source] of [["check.mjs", `${s.name}.mjs`], ["common.mjs", "common.mjs"]]) {
        files[`${dir}/scripts/${name}`] = readFileSync(join(ROOT, "scripts", "checks", source), "utf8").replaceAll("\r\n", "\n");
      }
    }
  }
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

// Generated skill folders without a SKILL.md, for example left behind by a rename.
function emptySkillDirs() {
  const out = [];
  const plugins = join(ROOT, "plugins");
  if (!existsSync(plugins)) return out;
  for (const p of readdirSync(plugins)) {
    const skills = join(plugins, p, "skills");
    if (!existsSync(skills)) continue;
    for (const s of readdirSync(skills)) if (!existsSync(join(skills, s, "SKILL.md"))) out.push(`plugins/${p}/skills/${s}`);
  }
  return out;
}

function pruneEmptyDirs(dir) {
  if (!existsSync(dir)) return;
  for (const e of readdirSync(dir, { withFileTypes: true })) if (e.isDirectory()) pruneEmptyDirs(join(dir, e.name));
  if (readdirSync(dir).length === 0) rmdirSync(dir);
}

function listFiles(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...listFiles(p));
    else out.push(relative(ROOT, p).split(sep).join("/"));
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
      .filter(([p, c]) => !existsSync(join(ROOT, p)) || readFileSync(join(ROOT, p), "utf8").replaceAll("\r\n", "\n") !== c)
      .map(([p]) => p);
    const empties = emptySkillDirs();
    if (stale.length || strays.length || empties.length) {
      console.error("Generated files are out of date. Run: node scripts/build.mjs");
      for (const p of stale) console.error(`  stale: ${p}`);
      for (const p of strays) console.error(`  stray: ${p}`);
      for (const p of empties) console.error(`  empty skill folder: ${p}`);
      process.exit(1);
    }
  } else {
    for (const p of strays) rmSync(join(ROOT, p));
    pruneEmptyDirs(join(ROOT, "plugins"));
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

// Run only when executed directly, so tests can import validate(). Compare real paths to survive symlinks.
function isEntryPoint() {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}
if (isEntryPoint()) main();
