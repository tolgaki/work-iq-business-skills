#!/usr/bin/env node
// Packages generated plugins for hosts that take uploads instead of marketplaces.
//   node scripts/package.mjs   ->  dist/claude-skills/<skill>.zip   (Claude.ai and Claude Desktop skill upload)
//                                  dist/chatgpt/<plugin>.zip         (ChatGPT workspace upload)
// Requires the `zip` command (preinstalled on macOS and most Linux distributions).
import { readdirSync, mkdirSync, rmSync, cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PLUGINS = join(ROOT, "plugins");
const DIST = join(ROOT, "dist");
const LICENSE = join(ROOT, "LICENSE");

function zip(cwd, target, entries) {
  execFileSync("zip", ["-qr", target, ...entries, "-x", "*.DS_Store"], { cwd, stdio: "inherit" });
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(join(DIST, "claude-skills"), { recursive: true });
mkdirSync(join(DIST, "chatgpt"), { recursive: true });

const stageRoot = join(tmpdir(), `wiq-${process.pid}`);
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
    rmSync(stage, { recursive: true, force: true });
    cpSync(join(skillsDir, skill), stage, { recursive: true });
    cpSync(LICENSE, join(stage, "LICENSE"));
    zip(dirname(stage), join(DIST, "claude-skills", `${skill}.zip`), [skill]);
    skillZips++;
  }

  // ChatGPT expects plugin.json at the ZIP root. It reaches Microsoft 365 through the hosted
  // Work IQ plugin, so the local stdio MCP config is left out.
  const stage = join(stageRoot, "chatgpt", plugin);
  rmSync(stage, { recursive: true, force: true });
  mkdirSync(stage, { recursive: true });
  for (const f of ["plugin.json", "README.md", "LICENSE"]) cpSync(join(dir, f), join(stage, f));
  cpSync(skillsDir, join(stage, "skills"), { recursive: true });
  zip(stage, join(DIST, "chatgpt", `${plugin}.zip`), ["."]);
}
rmSync(stageRoot, { recursive: true, force: true });

console.log(`Packaged ${plugins.length} ChatGPT plugin ZIPs and ${skillZips} Claude skill ZIPs in dist/.`);
