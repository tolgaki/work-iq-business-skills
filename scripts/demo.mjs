// Print comparable MCP arguments without contacting a tenant or accepting real IDs.
import { randomUUID } from "node:crypto";
import { loadCatalog } from "./build.mjs";
import { directCalls, evidenceReads, fixtureValues, renderRecipe } from "./recipes.mjs";

const name = process.argv[2] ?? "close-variance-pack";
const skill = (await loadCatalog()).flatMap((v) => v.skills).find((s) => s.name === name);
if (!skill) {
  console.error(`Unknown skill: ${name}. See docs/skills-catalog.md.`);
  process.exit(1);
}

const sessionId = randomUUID();
const reads = evidenceReads(skill.evidence);
const values = fixtureValues(reads);
const calls = directCalls(skill, values, sessionId);
const check = skill.outcome ? (await import(`./checks/${skill.name}.mjs`)).default : undefined;
console.log(JSON.stringify({
  skill: name,
  prompt: skill.examples[0],
  fictionalResult: skill.sample,
  fixture: "Synthetic IDs only. No requests sent. Do not execute these reads against a tenant.",
  direct: calls.length === 1 ? calls[0] : calls,
  recipe: { name: "run_recipe", arguments: { sessionId, wiqr: renderRecipe(skill), values, dryRun: true } },
  probe: { name: "run_recipe", arguments: { sessionId, wiqr: renderRecipe(skill, { probe: true }), values, dryRun: false } },
  outcome: skill.outcome,
  calculation: check && { input: skill.exampleInput, computed: check(skill.exampleInput) },
  verify: skill.check,
}, null, 2));
