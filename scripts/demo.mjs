// Print comparable MCP arguments without contacting a tenant or accepting real IDs.
import { randomUUID } from "node:crypto";
import { loadCatalog } from "./build.mjs";
import { evidenceReads, renderRecipe } from "./recipes.mjs";

const name = process.argv[2] ?? "close-variance-pack";
const skill = (await loadCatalog()).flatMap((v) => v.skills).find((s) => s.name === name);
if (!skill) {
  console.error(`Unknown skill: ${name}. See docs/skills-catalog.md.`);
  process.exit(1);
}

const sessionId = randomUUID();
const reads = evidenceReads(skill.evidence);
const values = Object.fromEntries(reads.flatMap((r) => r.params.map((p) => [p, `demo-${p}`])));
const entityUrls = reads.map((r) => r.url.replace(/\$\{@(\w+)\}/g, (_, id) => values[id]));
console.log(JSON.stringify({
  skill: name,
  prompt: skill.examples[0],
  fictionalResult: skill.sample,
  fixture: "Synthetic IDs only. No requests sent. Do not execute these reads against a tenant.",
  direct: { name: "fetch", arguments: { sessionId, entityUrls, query: skill.summary } },
  recipe: { name: "run_recipe", arguments: { sessionId, wiqr: renderRecipe(skill), values, dryRun: true } },
  verify: skill.check,
}, null, 2));
