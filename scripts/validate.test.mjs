// Regression tests for the catalog validator and the packager. Run: node --test scripts/
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadCatalog, validate } from "./build.mjs";
import { checkRecordedBindings, labCase, verifyBindings } from "./lab.mjs";
import { directCalls } from "./recipes.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function skill(overrides = {}) {
  return {
    name: "sample-skill",
    scenario: "Sample scenario",
    title: "Sample",
    summary: "Does a sample thing.",
    description:
      "Builds a sample output from Microsoft 365 mail and files through Work IQ. Use when the user asks for the sample report, the sample brief or a sample summary.",
    inputs: ["Period"],
    workiqValue: "Match the report to owner confirmations in mail.",
    evidence: ["report:file", "owner:mail"],
    check: "Match the owner's confirmation to the reporting period.",
    sample: "The March report is unsigned. Ask the reviewer for approval.",
    workiq: [{ tool: "ask", use: "Find context.", example: "What happened?" }],
    steps: ["Do it."],
    output: ["Result"],
    examples: ["Make the sample."],
    ...overrides,
  };
}

function vertical(skills, overrides = {}) {
  return {
    id: "test",
    order: 1,
    vertical: "Test",
    plugin: "workiq-test",
    displayName: "Work IQ Test",
    tagline: "t",
    description: "d",
    persona: "p",
    defaultPrompts: ["a"],
    scenarios: ["Sample scenario"],
    skills,
    ...overrides,
  };
}

const errorsFor = (row) => validate([vertical([skill({ workiq: [{ tool: "ask", use: "x" }, row] })])]);

test("a valid catalog passes", () => {
  assert.deepEqual(validate([vertical([skill()])]), []);
});

test("write tools need approval === true, not a truthy value", () => {
  const errors = errorsFor({ tool: "create_entity", use: "Save it.", approval: "false", effect: "saves-mail-draft" });
  assert.ok(errors.some((e) => e.includes("must set approval: true")));
});

test("write tools need a declared effect", () => {
  const errors = errorsFor({ tool: "create_entity", use: "Save a mail draft.", approval: true });
  assert.ok(errors.some((e) => e.includes("needs effect")));
});

test("a channel post cannot be described as a draft", () => {
  const errors = errorsFor({ tool: "create_entity", use: "Post the handoff as a draft in the channel.", approval: true, effect: "publishes" });
  assert.ok(errors.some((e) => e.includes("calls it a draft")));
});

test("a channel post must declare the publishes effect", () => {
  const errors = errorsFor({ tool: "create_entity", use: "Post the handoff in the channel.", approval: true, effect: "saves-mail-draft" });
  assert.ok(errors.some((e) => e.includes('effect must be "publishes"')));
});

test("a meeting with attendees must declare sends-invitations", () => {
  const errors = errorsFor({ tool: "create_entity", use: "Create the kickoff invite for attendees.", approval: true, effect: "creates-private-item" });
  assert.ok(errors.some((e) => e.includes("sends-invitations")));
});

test("mislabelled sends, posts and invitations are rejected", () => {
  const rows = [
    { tool: "create_entity", use: "Create a check-in meeting with content owners invited.", approval: true, effect: "creates-private-item" },
    { tool: "do_action", use: "Reply to all.", example: "/me/messages/1/replyAll", approval: true, effect: "saves-mail-draft" },
    { tool: "do_action", use: "Send the approved follow-up.", example: "/me/sendMail", approval: true, effect: "saves-mail-draft" },
    { tool: "create_entity", use: "Posts the handover to the team in Teams.", approval: true, effect: "saves-mail-draft" },
    { tool: "create_entity", use: "Posting the update for the team.", approval: true, effect: "creates-private-item" },
  ];
  for (const row of rows) assert.ok(errorsFor(row).length > 0, row.use);
  assert.deepEqual(errorsFor({ tool: "do_action", use: "Save a reply.", example: "/me/messages/1/createReply", approval: true, effect: "saves-mail-draft" }), []);
});

test("catalog cannot inject recipe operations or ambiguous bindings", () => {
  assert.ok(errorsFor({ tool: "run_recipe", use: "send" }).some((e) => e.includes("generated read-only")));
  for (const evidence of [[], ["report:file", "report:mail"], ["report:file", "x:delete"], ["report:file", "owner\nsend:mail"]]) {
    assert.ok(validate([vertical([skill({ evidence })])]).some((e) => e.includes("evidence source")));
  }
});

test("examples must work in both the installed skill and the plugin table", () => {
  for (const sample of [undefined, " ", "a | b", "two\nlines"]) {
    assert.ok(validate([vertical([skill({ sample })])]).some((e) => e.includes("fictional result")));
  }
});

test("fetch_blob is rejected for every file type, including plain text", () => {
  for (const use of ["Read the contract .docx.", "Read the sync.log file."]) {
    assert.ok(errorsFor({ tool: "fetch_blob", use }).some((e) => e.includes("raw Base64 bytes")), use);
  }
});

test("example paths must use Work IQ's default allowed prefixes", () => {
  const errors = errorsFor({ tool: "fetch", use: "Read versions.", example: "/drives/1/items/2/versions" });
  assert.ok(errors.some((e) => e.includes("outside Work IQ's default allowed paths")));
  assert.deepEqual(errorsFor({ tool: "fetch", use: "Read versions.", example: "/me/drive/items/2/versions" }), []);
});

test("every scenario maps to exactly one skill", () => {
  const missing = validate([vertical([skill()], { scenarios: ["Sample scenario", "Second scenario"] })]);
  assert.ok(missing.some((e) => e.includes('"Second scenario" is covered by 0 skills')));
  const duplicated = validate([vertical([skill(), skill({ name: "sample-two" })])]);
  assert.ok(duplicated.some((e) => e.includes("covered by 2 skills")));
  const unlisted = validate([vertical([skill(), skill({ name: "sample-two", scenario: "Not on the slide" })])]);
  assert.ok(unlisted.some((e) => e.includes("is not in the vertical's scenarios list")));
});

test("generated files are current", () => {
  execFileSync("node", [join(ROOT, "scripts/build.mjs"), "--check"], { stdio: "pipe" });
});

test("offline demo binds the same sources for direct and WIQR without executing reads", () => {
  const demo = JSON.parse(execFileSync(process.execPath, [join(ROOT, "scripts/demo.mjs"), "exec-meeting-debrief"]));
  const { wiqr, values, dryRun, sessionId } = demo.recipe.arguments;
  assert.equal(dryRun, true);
  assert.equal(sessionId, demo.direct.arguments.sessionId);
  const expanded = wiqr.replace(/\$\{@(\w+)\}/g, (_, id) => values[id]);
  assert.deepEqual([...expanded.matchAll(/fetch "([^"]+)"/g)].map((m) => m[1]), demo.direct.arguments.entityUrls);
  assert.match(demo.direct.arguments.entityUrls[1], /^\/chats\/demo-correctionChatId\/messages\/demo-correctionMessageId\?/);
});

test("all shipped recipes bind multiline parameters and match documented direct batches", async () => {
  const flagship = [];
  for (const v of await loadCatalog()) for (const s of v.skills) {
    const dir = join(ROOT, "plugins", v.plugin, "skills", s.name);
    const md = readFileSync(join(dir, "SKILL.md"), "utf8");
    assert.ok(md.includes(`Use ${s.name}. ${s.examples[0]} No writes.`), s.name);
    assert.ok(md.includes(`(fictional, not evidence):** ${s.sample}`), s.name);
    if (s.evidence.some((r) => /:(mail|event|approvalMail|invite|calendar|inbox)$/.test(r))) assert.match(md, /delegated mailbox, skip this recipe/);
    if (s.evidence.some((r) => r.endsWith(":file"))) assert.match(md, /get_structured_text/);
    if (s.evidence.some((r) => r.endsWith(":chat"))) assert.match(md, /channel posts skip this recipe/);
    const item = labCase(v, s);
    if (s.outcome) flagship.push(item);
    const { plan, expected } = item;
    for (const key of [...Object.keys(plan.values), ...Object.keys(expected)]) assert.ok(md.includes(`\`${key}\``), key);
    for (const [, path] of plan.wiqr.matchAll(/(?:fetch|call_function) "([^"]+)"/g)) assert.ok(md.includes(`\`${path}\``));
  }
  assert.equal(checkRecordedBindings(flagship), flagship.length);
});

test("lab rejects the old inline params, arbitrary verbs, path fragments and ambiguous dates", async () => {
  const catalogs = await loadCatalog();
  const v = catalogs.find((v) => v.id === "sales");
  const s = v.skills.find((s) => s.name === "pipeline-risk-review");
  const { plan: { wiqr, values }, expected } = labCase(v, s);
  assert.match(expected.nextMeetingEvidence, /attendees/);
  assert.throws(() => verifyBindings(s, wiqr.replace(/params \{[^}]+\}/, "params { a: string, b: string }"), values), /one declaration/);
  assert.throws(() => verifyBindings(s, wiqr.replace("call_function", "do_action"), values), /Unexpected statement/);
  for (const id of ["../x", "%2F", "%252f", "a?b", "a#b", ""]) {
    assert.throws(() => directCalls(s, { ...values, buyerMessageId: id }, "test"));
  }
  const exec = catalogs.find((v) => v.id === "executives");
  const day = exec.skills.find((s) => s.name === "exec-command-center");
  const fixture = labCase(exec, day).plan.values;
  for (const end of ["2026-02-30T00:00:00Z", fixture.meetingsStartUtc, "2026-12-03"]) {
    assert.throws(() => directCalls(day, { ...fixture, meetingsEndUtc: end }, "test"));
  }
});

test("marketplaces resolve the same plugins, skills and Work IQ configurations", async () => {
  const json = (path) => JSON.parse(readFileSync(join(ROOT, path), "utf8"));
  const catalogs = await loadCatalog();
  for (const path of [".github/plugin", ".claude-plugin", ".agents/plugins"]) {
    const entries = json(`${path}/marketplace.json`).plugins;
    assert.deepEqual(entries.map((p) => p.name), catalogs.map((v) => v.plugin));
    for (const entry of entries) {
      const base = entry.source.path ?? entry.source;
      const root = json(`${base}/plugin.json`);
      assert.equal(root.name, entry.name);
      assert.equal(json(`${base}/.claude-plugin/plugin.json`).name, root.name);
      const gemini = json(`${base}/gemini-extension.json`);
      assert.equal(gemini.name, root.name);
      const { type, ...local } = json(`${base}/mcp.json`).mcpServers.workiq;
      assert.equal(type, "stdio");
      assert.deepEqual(gemini.mcpServers.workiq, local);
      assert.deepEqual(json(`${base}/.mcp.json`).mcpServers.workiq, local);
      for (const skill of entry.skills ?? []) assert.match(readFileSync(join(ROOT, skill, "SKILL.md"), "utf8"), /^---/);
    }
  }
});

test("every upload carries recipes and a license; only standard bundles local MCP", async () => {
  execFileSync("node", [join(ROOT, "scripts/package.mjs")], { stdio: "pipe" });
  const list = (path) => {
    const win = process.platform === "win32";
    return execFileSync(win ? "tar.exe" : "unzip", [win ? "-tf" : "-Z1", join(ROOT, "dist", path)]).toString().split(/\r?\n/);
  };
  for (const v of await loadCatalog()) {
    const chat = list(`chatgpt/${v.plugin}.zip`);
    const standard = list(`standard/${v.plugin}.zip`);
    assert.ok(chat.includes("plugin.json") && chat.includes("LICENSE"));
    assert.ok(!chat.includes("mcp.json"));
    assert.deepEqual(standard.filter((f) => f !== "mcp.json").sort(), chat.sort());
    assert.ok(standard.includes("mcp.json"));
    for (const { name, outcome } of v.skills) {
      const claude = list(`claude-skills/${name}.zip`);
      assert.ok(claude.includes(`${name}/LICENSE`));
      for (const file of ["SKILL.md", "references/evidence.wiqr", ...(outcome ? ["scripts/check.mjs", "scripts/common.mjs"] : [])]) {
        assert.ok(chat.includes(`skills/${name}/${file}`));
        assert.ok(claude.includes(`${name}/${file}`));
      }
    }
  }
});
