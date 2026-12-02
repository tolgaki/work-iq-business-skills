// Regression tests for the catalog validator and the packager. Run: node --test scripts/
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { validate } from "./build.mjs";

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

test("undocumented Work IQ tools are rejected", () => {
  for (const tool of ["discover", "run_recipe"]) {
    assert.ok(errorsFor({ tool, use: "x" }).some((e) => e.includes("not in the Work IQ tool reference")), tool);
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

test("ChatGPT ZIPs have plugin.json at the root and every ZIP carries the license", { skip: !hasZip() }, () => {
  execFileSync("node", [join(ROOT, "scripts/package.mjs")], { stdio: "pipe" });
  const chatgpt = execFileSync("unzip", ["-Z1", join(ROOT, "dist/chatgpt/workiq-finance.zip")]).toString().split("\n");
  assert.ok(chatgpt.includes("plugin.json"));
  assert.ok(chatgpt.includes("LICENSE"));
  assert.ok(!chatgpt.includes("mcp.json"));
  const claude = execFileSync("unzip", ["-Z1", join(ROOT, "dist/claude-skills/gl-reconciliation.zip")]).toString().split("\n");
  assert.ok(claude.includes("gl-reconciliation/SKILL.md"));
  assert.ok(claude.includes("gl-reconciliation/LICENSE"));
});

function hasZip() {
  try {
    execFileSync("zip", ["-v"], { stdio: "ignore" });
    return existsSync(join(ROOT, "plugins"));
  } catch {
    return false;
  }
}
