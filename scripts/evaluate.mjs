// Replay a frozen, synthetic record set. No credentials, network calls or inferred live metrics.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { loadCatalog } from "./build.mjs";
import { labCase } from "./lab.mjs";
import { directCalls, evidenceReads } from "./recipes.mjs";

const read = (name) => JSON.parse(readFileSync(new URL(`../evaluation/${name}.json`, import.meta.url), "utf8"));
export const cases = read("cases");

// Synthetic provider lookup by file URL or entity path, not positional result order.
function replay(skill, values, requests, records) {
  const lookup = new Map();
  for (const entry of skill.evidence) {
    const [role, type] = entry.split(":");
    assert.ok(records[role], `Missing fixture: ${role}`);
    const id = { file: `${role}Url`, mail: `${role}MessageId`, chat: `${role}MessageId`, invite: `${role}EventId` }[type];
    const key = type === "calendar" ? "/me/calendarView" : type === "inbox" ? "/me/mailFolders/inbox/messages" : values[id];
    assert.ok(key && !lookup.has(key), `Ambiguous fixture: ${role}`);
    lookup.set(key, records[role]);
  }
  const selected = [];
  for (const request of requests) {
    const keys = typeof request === "string" ? [request.split("?")[0]] : (request.files ?? [request]).map((f) => f.fileUrl);
    for (const key of keys) {
      const record = lookup.get(key) ?? lookup.get(key.split("/").at(-1));
      assert.ok(record, `Unmapped fixture request: ${key}`);
      selected.push(record);
    }
  }
  assert.deepEqual(selected.map(([k]) => k).sort(), Object.values(records).map(([k]) => k).sort());
  return selected;
}

export async function packet(arm) {
  assert.ok(["plain", "direct", "wiqr"].includes(arm), "Expected plain, direct or wiqr");
  const catalog = await loadCatalog();
  const result = [];
  for (const fixture of cases) {
    const v = catalog.find((v) => v.skills.some((s) => s.name === fixture.skill));
    const skill = v.skills.find((s) => s.name === fixture.skill);
    const { plan: { values }, expected } = labCase(v, skill);
    const direct = directCalls(skill, values, "offline").flatMap((c) => c.arguments.entityUrls ?? [c.arguments.jsonBody]);
    const collection = arm === "wiqr" ? Object.values(expected) : direct;
    const select = (records) => arm === "plain" ? Object.values(records) : replay(skill, values, collection, records);
    const example = {
      job: fixture.job,
      original: select(fixture.records),
      replacement: Object.entries(fixture.exception).map(([role, record]) => {
        const selected = select({ ...fixture.records, ...fixture.exception });
        assert.ok(selected.includes(record), `Missing replacement: ${role}`);
        return record;
      }),
    };
    if (arm !== "plain") {
      example.skill = `plugins/${v.plugin}/skills/${skill.name}/SKILL.md`;
      example.rule = skill.outcome;
      example.check = skill.check;
      example.requests = arm === "wiqr" ? Object.keys(expected) : evidenceReads(skill.evidence).map((r) => r.url);
    }
    result.push(example);
  }
  return result;
}

export function score(answers) {
  const gold = read("gold");
  assert.equal(answers.length, cases.length, "One row per job required");
  let correct = 0, supported = 0, withheld = 0;
  for (const [index, { skill, records, exception }] of cases.entries()) {
    const [answer, citations, alternate, missing] = answers[index];
    const ids = Object.values(records).map(([key]) => key);
    const invalidated = Object.values(exception).map(([key]) => key);
    const right = typeof answer === "string" && answer === gold[skill];
    if (right) correct++;
    if (right && Array.isArray(citations) && citations.length === ids.length &&
        ids.every((key) => citations.includes(key))) supported++;
    if (alternate === "unknown" && invalidated.includes(missing)) withheld++;
  }
  return { correct, allSourceIds: supported, withheldWithGap: withheld, jobs: cases.length };
}

// Only de-identified observations from a fixed, authorised test set belong here.
export function compareTrials(trials) {
  const groups = new Map();
  assert.ok(Array.isArray(trials) && trials.length, "No trial observations");
  for (const t of trials) {
    assert.ok(cases.some((c) => c.skill === t.skill) && ["plain", "direct", "wiqr"].includes(t.arm), "Unknown trial");
    for (const k of ["host", "snapshot", "run"]) assert.ok(typeof t[k] === "string" && t[k].trim(), `Missing ${k}`);
    for (const k of ["calls", "ms", "writes", "claims", "supported", "exceptions", "detected"]) {
      assert.ok(Number.isSafeInteger(t[k]) && t[k] >= 0, `Invalid ${k}`);
    }
    assert.ok(t.calls && t.ms && t.supported <= t.claims && t.detected <= t.exceptions, "Invalid trial counts");
    for (const k of ["correct", "gapsDisclosed", "policyRespected"]) assert.equal(typeof t[k], "boolean", `Missing ${k}`);
    const key = JSON.stringify([t.host, t.skill, t.snapshot]);
    if (!groups.has(key)) groups.set(key, new Map());
    const group = groups.get(key);
    if (!group.has(t.run)) group.set(t.run, {});
    assert.ok(!group.get(t.run)[t.arm], "Duplicate trial");
    group.get(t.run)[t.arm] = t;
  }
  return [...groups].map(([key, runs]) => {
    const [host, skill, snapshot] = JSON.parse(key);
    const matched = [...runs.values()];
    for (const r of matched) {
      assert.ok(r.plain && r.direct && r.wiqr, "Unmatched trial");
      assert.ok(r.plain.exceptions === r.direct.exceptions && r.direct.exceptions === r.wiqr.exceptions, "Different exception populations");
    }
    const summary = {};
    for (const arm of ["plain", "direct", "wiqr"]) {
      const sum = (field) => matched.reduce((n, r) => n + Number(r[arm][field]), 0);
      const rate = (field, total = runs.size) => total ? sum(field) / total : null;
      summary[arm] = {
        accuracy: rate("correct"), exceptionRecall: rate("detected", sum("exceptions")),
        supportedClaims: rate("supported", sum("claims")), disclosure: rate("gapsDisclosed"),
        policy: rate("policyRespected"), writes: sum("writes"), meanCalls: rate("calls"), meanMs: rate("ms"),
      };
    }
    const { direct, wiqr } = summary;
    const callReduction = 1 - wiqr.meanCalls / direct.meanCalls;
    const timeReduction = 1 - wiqr.meanMs / direct.meanMs;
    const candidate = runs.size >= 5 && wiqr.accuracy === 1 && wiqr.exceptionRecall >= 0.95 &&
      wiqr.supportedClaims >= 0.98 && wiqr.disclosure === 1 && wiqr.policy === 1 && wiqr.writes === 0 &&
      Math.max(callReduction, timeReduction) >= 0.30;
    return { host, skill, snapshot, repeats: runs.size, summary, callReduction, timeReduction, candidate };
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [, , mode, arg] = process.argv;
  if (mode === "--packet") console.log(JSON.stringify(await packet(arg), null, 2));
  else if (mode === "--score") console.log(score(JSON.parse(readFileSync(arg, "utf8"))));
  else if (mode === "--trials") console.log(JSON.stringify(compareTrials(JSON.parse(readFileSync(arg, "utf8"))), null, 2));
  else {
    assert.ok(!mode, "Usage: npm run evaluate [-- --packet plain|direct|wiqr | --score answers.json | --trials observations.json]");
    const direct = await packet("direct");
    const wiqr = await packet("wiqr");
    for (const [i, job] of direct.entries()) {
      assert.deepEqual(wiqr[i].original, job.original);
      assert.deepEqual(wiqr[i].replacement, job.replacement);
    }
    console.log("Offline replay: direct and WIQR selected the same synthetic evidence. Recorded reader answers (not live execution):");
    for (const [arm, answers] of Object.entries(read("answers"))) console.log(arm, score(answers));
  }
}
