#!/usr/bin/env node
// Packages generated plugins for hosts that take uploads instead of marketplaces.
//   node scripts/package.mjs   ->  dist/claude-skills/<skill>.zip   (Claude.ai and Claude Desktop skill upload)
//                                  dist/chatgpt/<plugin>.zip         (ChatGPT workspace or Agents API upload)
// Requires the `zip` command (preinstalled on macOS and most Linux distributions).
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PLUGINS = join(ROOT, "plugins");
const DIST = join(ROOT, "dist");

function zip(cwd, target, entry) {
  execFileSync("zip", ["-qr", target, entry, "-x", "*.DS_Store"], { cwd, stdio: "inherit" });
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(join(DIST, "claude-skills"), { recursive: true });
mkdirSync(join(DIST, "chatgpt"), { recursive: true });

let skillZips = 0;
const plugins = readdirSync(PLUGINS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
for (const plugin of plugins) {
  const dir = join(PLUGINS, plugin);
  const skillsDir = join(dir, "skills");

  // Claude.ai expects one ZIP per skill, containing the skill folder.
  for (const skill of readdirSync(skillsDir)) {
    zip(skillsDir, join(DIST, "claude-skills", `${skill}.zip`), skill);
    skillZips++;
  }

  // ChatGPT uses its hosted Work IQ plugin for Microsoft 365 access, so the local stdio
  // MCP config is left out. A .codex-plugin overlay is added for upload paths that require it.
  const stage = join(tmpdir(), `wiq-${process.pid}`, plugin);
  rmSync(stage, { recursive: true, force: true });
  mkdirSync(stage, { recursive: true });
  cpSync(join(dir, "plugin.json"), join(stage, "plugin.json"));
  cpSync(join(dir, "README.md"), join(stage, "README.md"));
  cpSync(skillsDir, join(stage, "skills"), { recursive: true });
  const manifest = JSON.parse(readFileSync(join(dir, "plugin.json"), "utf8"));
  mkdirSync(join(stage, ".codex-plugin"));
  writeFileSync(
    join(stage, ".codex-plugin", "plugin.json"),
    JSON.stringify(
      {
        name: manifest.name,
        version: manifest.version,
        description: manifest.description,
        skills: "./skills/",
        interface: manifest.extensions?.["com.openai"]?.interface,
      },
      null,
      2,
    ) + "\n",
  );
  zip(dirname(stage), join(DIST, "chatgpt", `${plugin}.zip`), plugin);
  rmSync(stage, { recursive: true, force: true });
}

if (!existsSync(DIST)) process.exit(1);
console.log(`Packaged ${plugins.length} ChatGPT plugin ZIPs and ${skillZips} Claude skill ZIPs in dist/.`);
