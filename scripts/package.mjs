#!/usr/bin/env node
// Packages generated plugins for hosts that take uploads instead of marketplaces.
//   node scripts/package.mjs   ->  dist/claude-skills/<skill>.zip   (Claude.ai and Claude Desktop skill upload)
//                                  dist/chatgpt/<plugin>.zip         (ChatGPT workspace upload)
//                                  dist/standard/<plugin>.zip        (Agent Plugins 1.0)
import { readdirSync, mkdirSync, mkdtempSync, rmSync, cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PLUGINS = join(ROOT, "plugins");
const DIST = join(ROOT, "dist");
const LICENSE = join(ROOT, "LICENSE");

function zip(cwd, target, entries) {
  const options = { cwd, stdio: "inherit" };
  if (process.platform === "win32") execFileSync("tar.exe", ["-a", "-cf", target, ...entries], options);
  else execFileSync("zip", ["-qr", target, ...entries, "-x", "*.DS_Store"], options);
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

execFileSync(process.execPath, [join(ROOT, "scripts/build.mjs"), "--check"], { stdio: "inherit" });
for (const name of ["claude-skills", "chatgpt", "standard"]) {
  const dir = join(DIST, name);
  mkdirSync(dir, { recursive: true });
  for (const file of readdirSync(dir)) if (file.endsWith(".zip")) rmSync(join(dir, file));
}

const stageRoot = mkdtempSync(join(tmpdir(), "wiq-"));
process.on("exit", () => rmSync(stageRoot, { recursive: true, force: true }));
let skillZips = 0;
const plugins = readdirSync(PLUGINS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
if (plugins.length === 0) fail("No plugins found. Run node scripts/build.mjs first.");

for (const plugin of plugins) {
  const dir = join(PLUGINS, plugin);
  const skillsDir = join(dir, "skills");
  const skills = readdirSync(skillsDir).filter((s) => existsSync(join(skillsDir, s, "SKILL.md")));
  if (skills.length === 0) fail(`${plugin} has no skills. Run node scripts/build.mjs first.`);

  // Claude.ai expects one ZIP per skill, containing the skill folder. The MIT notice travels with it.
  for (const skill of skills) {
    const stage = join(stageRoot, "skill", skill);
    cpSync(join(skillsDir, skill), stage, { recursive: true });
    cpSync(LICENSE, join(stage, "LICENSE"));
    zip(dirname(stage), join(DIST, "claude-skills", `${skill}.zip`), [skill]);
    skillZips++;
  }

  // ChatGPT expects plugin.json at the ZIP root. It reaches Microsoft 365 through the hosted
  // Work IQ plugin, so the local stdio MCP config is left out.
  const entries = ["plugin.json", "README.md", "LICENSE", "skills"];
  zip(dir, join(DIST, "chatgpt", `${plugin}.zip`), entries);
  zip(dir, join(DIST, "standard", `${plugin}.zip`), [...entries, "mcp.json"]);
}

console.log(`Packaged ${plugins.length} plugins each for ChatGPT and Agent Plugins, plus ${skillZips} Claude skill ZIPs in dist/.`);
