// Offline contract checks for the small WIQR subset we emit, not a WIQR engine.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { loadCatalog } from "./build.mjs";
import { directCalls, evidenceReads, fixtureValues, renderRecipe } from "./recipes.mjs";

export function verifyBindings(skill, text, values) {
  const lines = text.trim().split(/\r?\n/);
  assert.equal(lines.shift(), "wiqr/1.1");
  assert.equal(lines.shift(), "params {", "Use one declaration per line, not comma-separated params");
  const declared = new Set();
  while (lines[0] !== "}") {
    const match = /^  (\w+): string$/.exec(lines.shift());
    assert.ok(match && !declared.has(match[1]), "Invalid or duplicate declaration");
    declared.add(match[1]);
  }
  lines.shift();
  assert.deepEqual([...declared].sort(), Object.keys(values).sort(), "Unexpected binding keys");
  const used = new Set();
  function bind(key) {
    assert.ok(declared.has(key), `Undeclared parameter ${key}`);
    used.add(key);
    return values[key];
  }
  const expected = directCalls(skill, values, "offline");
  const urls = [];
  const functions = [];
  const output = lines.pop();
  const bindings = {};
  for (const line of lines) {
    const match = /^([a-z]\w*Evidence) = (fetch|call_function) "([^"]+)"(?: (.+))?$/.exec(line);
    assert.ok(match, `Unexpected statement: ${line}`);
    const [, name, verb, path, body] = match;
    assert.ok(!Object.hasOwn(bindings, name), "Duplicate output");
    if (verb === "fetch") {
      assert.equal(body, undefined);
      assert.match(path, /^\/(?:me\/(?:events\/|messages\/|calendarView\?|mailFolders\/inbox\/messages\?)|chats\/)/);
      const url = path.replace(/\$\{@(\w+)\}/g, (_, key) => bind(key));
      urls.push(url);
      bindings[name] = url;
    } else {
      assert.equal(path, "/sharepoint/get_structured_text");
      const json = body.replace(/(\w+): /g, '"$1": ').replace(/@(\w+)/g, (_, key) => JSON.stringify(bind(key)));
      bindings[name] = JSON.parse(json);
      functions.push({ functionUrl: path, jsonBody: bindings[name] });
    }
  }
  const names = evidenceReads(skill.evidence).map((r) => r.name);
  assert.deepEqual(Object.keys(bindings), names);
  assert.equal(output, `output { ${names.map((n) => `${n}: $${n}`).join(", ")} }`);
  assert.deepEqual(used, declared);
  assert.deepEqual(urls, expected.flatMap((c) => c.arguments.entityUrls ?? []));
  assert.deepEqual(functions, expected.filter((c) => c.name === "call_function")
    .map(({ arguments: { functionUrl, jsonBody } }) => ({ functionUrl, jsonBody })));
  return bindings;
}

export function labCase(v, s) {
  const reads = evidenceReads(s.evidence);
  const values = fixtureValues(reads);
  const file = new URL(`../plugins/${v.plugin}/skills/${s.name}/references/evidence.wiqr`, import.meta.url);
  const text = readFileSync(file, "utf8").replaceAll("\r\n", "\n");
  const expected = verifyBindings(s, text, values);
  const probe = renderRecipe(s, { probe: true });
  assert.doesNotMatch(probe, /^\w+ = /m);
  return { skill: s.name, plan: { wiqr: text, values, dryRun: true }, probe: { wiqr: probe, values, dryRun: false }, expected };
}

export function checkRecordedBindings(cases) {
  const observed = JSON.parse(readFileSync(new URL("../evaluation/binding-results.json", import.meta.url), "utf8"));
  for (const [name, result] of Object.entries(observed)) {
    assert.deepEqual(cases.find((c) => c.skill === name)?.expected, result, `Recheck server binding probe: ${name}`);
  }
  return Object.keys(observed).length;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const cases = (await loadCatalog()).flatMap((v) => v.skills.map((s) => labCase(v, s)));
  const [, , name, response] = process.argv;
  if (!name) {
    console.log(`${cases.length} shipped recipes match direct calls; ${checkRecordedBindings(cases)} match recorded no-operation results. Offline only.`);
  } else {
    const item = cases.find((c) => c.skill === name);
    assert.ok(item, `Unknown skill: ${name}`);
    if (response) {
      const actual = JSON.parse(readFileSync(response, "utf8"));
      assert.equal(actual.status, "completed");
      assert.equal(actual.summary, "no operations");
      assert.deepEqual(actual.result, item.expected);
      console.log(`${name}: server output matches the synthetic binding probe.`);
    } else console.log(JSON.stringify(item, null, 2));
  }
}
