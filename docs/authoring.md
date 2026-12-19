# Authoring skills

All plugin content is generated from `catalog/*.mjs`. Edit the catalog, never the files under `plugins/` or the marketplace files; the next build overwrites them.

## Add or change a skill

1. Open the catalog for the function, for example `catalog/finance.mjs`.
2. Add an object to `skills`, or edit an existing one. Use the fields below.
3. Run the build:

   ```shell
   node scripts/build.mjs
   ```

4. Read the generated `plugins/<plugin>/skills/<name>/SKILL.md` and try it in a host (see [installation](installation.md)).
5. Commit the catalog change **and** the generated files. CI runs `node scripts/build.mjs --check` and fails if they differ.

## Skill fields

| Field | Required | Notes |
|---|---|---|
| `name` | Yes | Lowercase, digits and single hyphens, up to 64 characters. Unique across all plugins. Becomes the folder name. |
| `scenario` | No | The exact scenario text from the vertical's `scenarios` list. Each listed scenario must map to exactly one skill. Leave it out for added skills. |
| `title` | Yes | Heading of the skill. |
| `summary` | Yes | One sentence, shown in tables and the Gemini context file. |
| `sample` | Yes | A fictional result showing a decision and next step. One line, no pipe characters. Never use tenant content. |
| `description` | Yes | 120 to 1,024 characters. Say **what** the skill does and **when** to use it, with phrases people actually say. Hosts route on this text, so it matters most. No angle brackets. |
| `persona` | No | Overrides the plugin persona for this skill. |
| `inputs` | Yes | What the skill may need from the user. It asks only for what Work IQ can't supply. |
| `evidence` | Yes | Two to six distinct roles, e.g. `["forecast:file", "buyer:mail", "nextMeeting:invite"]`. Use lower camel case plus `:file` (same-site inline text), `:mail`, `:event`, `:chat`, `:calendar` or `:inbox` (bounded windows). Use `:approvalMail` for sent time and `:invite` for attendee responses. No code or paths. |
| `outcome`, `exampleInput` | Together | For a repeatable calculation, explain how to verify and normalise the facts. Supply a fictional JSON input and `scripts/checks/<name>.mjs` using the shared checker. Add a controlled case, gold answer and server binding observation before publishing. |
| `check` | Yes | A job-specific decision rule: what would invalidate a conclusion, which source controls, or how to reconcile measurements. |
| `workiqValue` | Yes | Which sources Work IQ connects and how they change the decision. |
| `workiq` | Yes | List of `{ tool, use, example, approval, effect }`. Must include `ask` or `retrieve`. Write tools need `approval: true` and an `effect`: `saves-mail-draft`, `creates-private-item`, `sends-mail`, `publishes`, `sends-invitations` or `changes-setting`. |
| `steps` | Yes | Numbered workflow, four to seven concrete steps. |
| `output` | Yes | Output sections. The bottom line, Sources and Gaps sections are added automatically. |
| `guardrails` | No | Skill-specific limits. Shared rules are added automatically; don't repeat them. |
| `examples` | Yes | Two or three real prompts. Shown under **When to use**. |
| `notFor` | No | What the skill should not be used for, naming the better skill. Use it whenever another plugin has a similar skill. |
| `related` | No | Names of skills that pair well with this one. |

## Add a function (new plugin)

Create `catalog/<id>.mjs` exporting a default object with `id`, `order`, `vertical`, `plugin`, `displayName`, `tagline`, `description`, `persona`, `keywords`, `defaultPrompts`, `scenarios` and `skills`. Use `catalog/finance.mjs` as the model. The build adds it to all three marketplaces.

## Work IQ rules the build enforces

- Use only tools in the [Work IQ tool reference](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/mcp/tool-reference). For CRM, ticketing or billing data use `retrieve` with `GraphConnectors`, or `search_paths` and `call_function`.
- Use native file content where available. Never treat `fetch_blob` bytes, a search hit or a delegated answer as proof of completeness. Do not add arbitrary `run_recipe` rows. [WIQR](recipes.md) is generated alongside the direct paths; inspect both with `npm run demo -- <name>`.
- For availability use the catalog shorthand `getSchedule`, rendered as the fixed read-only `/me/calendar/getSchedule` action. Do not use it for bookings.
- Keep Graph examples under `/me`, `/users` or `/sites`, and use date filters with a UTC offset.
- Describe writes by their real effect. Only mail saved to Drafts is a draft; channel posts publish and meetings with attendees send invitations.

Run `npm run lab`, `npm run evaluate` and `npm test`. Use [the lab procedure](recipes.md#capability-lab) to refresh binding observations after a contract change. Never record tenant results or generate expected server observations from the code under test.

## Writing guidance

- Write for someone new to the task. Short sentences, plain words, and explain terms the first time.
- Be concrete in Work IQ examples: real-looking file names, people, dates and amounts make better queries.
- Prefer evidence over assertion: each step should say where the fact comes from.
- Keep the user in control: drafts, never sends.

## Release

1. Bump `version` in `scripts/build.mjs` (`MARKETPLACE.version`), or per plugin with a `version` field in its catalog.
2. Run `node scripts/build.mjs` and `node scripts/package.mjs`.
3. Merge to `main`. Hosts pick up the change on their next marketplace refresh.
