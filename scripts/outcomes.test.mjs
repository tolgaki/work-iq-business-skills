import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { loadCatalog } from "./build.mjs";
import { cases, compareTrials, packet, score } from "./evaluate.mjs";
import reconcile from "./checks/gl-reconciliation.mjs";
import forecast from "./checks/pipeline-risk-review.mjs";
import triage from "./checks/sla-risk-triage.mjs";
import deadlines from "./checks/obligations-deadline-tracker.mjs";
import brief from "./checks/exec-command-center.mjs";
import optimize from "./checks/campaign-optimization.mjs";

const verified = { complete: true, sources: ["source:1"] };

test("installed checks run from the documented examples and refuse incomplete coverage", async () => {
  const checked = [];
  for (const v of await loadCatalog()) for (const s of v.skills.filter((s) => s.outcome)) {
    const root = new URL(`../plugins/${v.plugin}/skills/${s.name}/`, import.meta.url);
    const input = JSON.parse(readFileSync(new URL("SKILL.md", root), "utf8").match(/```json\s+([\s\S]+?)```/)[1]);
    const run = (data) => spawnSync(process.execPath, [fileURLToPath(new URL("scripts/check.mjs", root))],
      { input: JSON.stringify(data), encoding: "utf8" });
    const good = run(input);
    assert.equal(good.status, 0, good.stderr);
    assert.deepEqual(JSON.parse(good.stdout).sources, input.sources);
    const partial = run({ ...input, complete: false });
    assert.equal(partial.status, 1);
    assert.equal(JSON.parse(partial.stderr).status, "withheld");
    checked.push(s.name);
  }
  assert.deepEqual(checked.sort(), cases.map((c) => c.skill).sort());
});

test("GL bridge preserves sign, excludes unsupported amounts and rejects duplicate IDs", () => {
  const item = { id: "T9", amount: 8200, supported: true };
  const input = { ...verified, ledger: 148900, statement: 137400, items: [item, { id: "fee", amount: 3300, supported: false }] };
  assert.equal(reconcile(input).residual, 3300);
  assert.equal(reconcile({ ...input, ledger: 100000, items: [] }).residual, -37400);
  assert.throws(() => reconcile({ ...input, items: [item, item] }), /Duplicate/);
  assert.throws(() => reconcile({ ...input, ledger: 1.1 }), /ledger/);
  assert.throws(() => reconcile({ ...input, sources: [] }), /source/);
});

test("offsetting GL errors stay open even with matching totals; incomplete extracts fail closed", () => {
  const input = { ...verified, ledger: 100, statement: 100, items: [],
    ledgerRows: [{ id: "A", amount: 100 }], statementRows: [{ id: "B", amount: 100 }] };
  const result = reconcile(input);
  assert.equal(result.status, "investigate");
  assert.deepEqual(result.differences, [{ id: "A", delta: 100 }, { id: "B", delta: -100 }]);
  assert.throws(() => reconcile({ ...input, statementRows: [] }), /control total/);
  assert.throws(() => reconcile({ ...input, items: [{ id: "A", amount: 50, supported: true }] }), /does not match/);
});

test("buyer evidence beats seller confidence, missing evidence does not imply on track", () => {
  const deal = { id: "C47", close: "2026-12-11", category: "Commit", buyerReview: "2026-12-14" };
  const result = forecast({ ...verified, deals: [deal, { ...deal, id: "C74", buyerReview: null }] });
  assert.deepEqual(result.deals.map((d) => d.status), ["close at risk", "buyer date unknown"]);
  assert.equal(result.deals[0].category, "Commit");
});

test("case clocks are independent and a paused clock is never a breach by subtraction", () => {
  const c = { id: "411", state: "active", minutes: 42, warning: 45, kind: "resolution" };
  const result = triage({ ...verified, clocks: [{ ...c, state: "paused", minutes: -5 },
    { ...c, kind: "response", state: "satisfied" }, { ...c, id: "412" }, { ...c, id: "413", warning: null }] });
  assert.equal(result.cases, 3);
  assert.deepEqual(result.clocks.map((r) => r.status), ["paused", "satisfied", "at risk", "unknown"]);
});

test("notice dates use verified local calendar offsets only", () => {
  const o = { id: "A", basis: "calendar", confirmed: true, trigger: "2027-03-01", offsetDays: -15 };
  const result = deadlines({ ...verified, obligations: [o, { ...o, id: "B", basis: "business" }] });
  assert.equal(result.obligations[0].candidateDate, "2027-02-14");
  assert.equal(result.obligations[1].status, "counsel review");
  assert.throws(() => deadlines({ ...verified, obligations: [{ ...o, trigger: "2027-02-29" }] }), /valid ISO/);
});

test("rank unresolved decisions by deadline then impact, not delegated or closed work", () => {
  const d = { id: "D1", dueUtc: "2026-12-01T10:00:00Z", impact: 3, executiveOnly: true, open: true };
  const result = brief({ ...verified, decisions: [{ ...d, id: "D2", impact: 2 }, d, { ...d, id: "D3", executiveOnly: false },
    { ...d, id: "D4", open: false }, { ...d, id: "D5", dueUtc: null }] });
  assert.deepEqual(result.ranked.map((r) => r.id), ["D1", "D2"]);
  assert.deepEqual(result.proposedDelegation, ["D3"]);
  assert.deepEqual(result.unverified, ["D5"]);
});

test("rates use percentage points and withhold immature or zero-denominator comparisons", () => {
  const input = { ...verified, minimum: 100, comparable: true, baseline: { visitors: 200, conversions: 24, mature: true },
    current: { visitors: 240, conversions: 36, mature: true } };
  assert.equal(optimize(input).changePoints, 3);
  assert.equal(optimize({ ...input, current: { ...input.current, mature: false } }).status, "hold");
  assert.equal(optimize({ ...input, current: { visitors: 0, conversions: 0, mature: true } }).status, "hold");
});

test("all three arms receive the same evidence and the scorer penalises missing support and false certainty", async () => {
  const evidence = (jobs) => jobs.map(({ original, replacement }) => ({ original, replacement }));
  const plain = evidence(await packet("plain"));
  for (const arm of ["direct", "wiqr"]) assert.deepEqual(evidence(await packet(arm)), plain);
  const answers = readFileSync(new URL("../evaluation/answers.json", import.meta.url), "utf8");
  const { direct } = JSON.parse(answers);
  direct[0][1] = ["wrong"];
  direct[1][2] = "yes";
  assert.deepEqual(score(direct), { correct: 6, allSourceIds: 5, withheldWithGap: 5, jobs: 6 });
});

test("a faster route cannot pass with a missing arm, policy failure, unsupported claim or hidden gap", () => {
  const trials = Array.from({ length: 5 }, (_, i) => ["plain", "direct", "wiqr"].map((arm) => ({
    host: "test", snapshot: "fixed", skill: "gl-reconciliation", run: String(i), arm,
    ms: 500, calls: arm === "wiqr" ? 2 : 4, writes: 0, exceptions: 1, detected: 1,
    claims: 2, supported: 2, correct: true, gapsDisclosed: true, policyRespected: true,
  }))).flat();
  assert.equal(compareTrials(trials)[0].candidate, true);
  assert.throws(() => compareTrials(trials.slice(1)), /Unmatched/);
  assert.throws(() => compareTrials([...trials, trials[0]]), /Duplicate/);
  for (const fail of [{ policyRespected: false }, { writes: 1 }, { supported: 1 }, { gapsDisclosed: false }, { correct: false }]) {
    assert.equal(compareTrials(trials.map((t, i) => i === 2 ? { ...t, ...fail } : t))[0].candidate, false);
  }
});
