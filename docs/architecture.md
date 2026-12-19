# Architecture

## The pieces

| Piece | What it is | Where |
|---|---|---|
| **Catalog** | The source of truth. One JavaScript module per function lists its skills: description, inputs, Work IQ calls, steps, output and guardrails. | `catalog/*.mjs` |
| **Generator** | Validates the catalog and writes every skill and manifest. | `scripts/build.mjs`, `scripts/templates.mjs` |
| **Skill** | A folder with a `SKILL.md` file in the open [Agent Skills](https://agentskills.io) format: YAML front matter (`name`, `description`) and Markdown instructions. | `plugins/<plugin>/skills/<skill>/` |
| **Plugin** | A bundle of skills plus the Work IQ MCP configuration, with a manifest for each host. | `plugins/<plugin>/` |
| **Marketplace** | A catalog file that lets a host list and install the plugins. | `.github/plugin/`, `.claude-plugin/`, `.agents/plugins/` |
| **Work IQ** | Microsoft's MCP server for Microsoft 365 data and Copilot reasoning. | `npx @microsoft/workiq mcp` locally, or `https://workiq.svc.cloud.microsoft/mcp` hosted |

## One plugin, four hosts

Every plugin folder carries the manifests each host looks for. The evidence standard is shared; available tools, consent and policies vary by host.

| File | Read by | Purpose |
|---|---|---|
| `plugin.json` | Copilot CLI, VS Code, ChatGPT, Codex | [Agent Plugins 1.0](https://github.com/agentplugins/agent-plugins-spec) manifest. `extensions.com.openai` holds ChatGPT display text and starter prompts. |
| `mcp.json` | Copilot CLI, VS Code, Codex | Agent Plugins MCP config. Starts Work IQ over stdio. |
| `.claude-plugin/plugin.json` | Claude Code | Claude manifest. |
| `.mcp.json` | Claude Code | Claude MCP config. Starts Work IQ. |
| `gemini-extension.json` | Gemini CLI | Extension manifest with the Work IQ MCP server. |
| `GEMINI.md` | Gemini CLI | Always-on context: the shared rules and a skill index. |
| `skills/*/SKILL.md` | All hosts | The skills. |

Copilot CLI gives a root `plugin.json` with the Agent Plugins `$schema` precedence over `.claude-plugin/plugin.json`, so the two manifests don't conflict.

`scripts/package.mjs` builds three distributions:

- `dist/claude-skills/<skill>.zip` for Claude.ai and Claude Desktop.
- `dist/chatgpt/<plugin>.zip` for ChatGPT workspaces, with `plugin.json` at the ZIP root as OpenAI requires. It drops `mcp.json`, because ChatGPT uses the hosted Work IQ plugin.
- `dist/standard/<plugin>.zip` for Agent Plugins 1.0 hosts, including `mcp.json` but no host-specific manifest files.

Every plugin folder and every ZIP includes the MIT `LICENSE`.

## How a skill uses Work IQ

Each skill has an **Evidence plan**. Its `evidence` roles generate direct calls and a matching [read-only WIQR recipe](recipes.md) from `scripts/recipes.mjs`. An ordered list of roles can become one same-site text batch, bounded mail/calendar windows and exact record reads. The host resolves identities, checks permissions, handles missing pages and reconciles evidence. `check` sets the decision rule. Six skills also package local [outcome checks](outcomes.md) for verified inputs. Neither the host nor the recipe gets authority to write from a successful check.

| Tool | Used for |
|---|---|
| `ask` | Requested Copilot delegation only. `fileUrls` can supply OneDrive or SharePoint context, not proof of complete file coverage. |
| `retrieve` | Grounding passages with source metadata, scoped with `capabilities` (Email, Meetings, TeamsMessages, OneDriveAndSharePoint, People, GraphConnectors). With `GraphConnectors` and `strategy: "copilot"` it reaches CRM, ticketing and billing data exposed through Copilot connectors. |
| `fetch` | Exact records or bounded collections. `query` supplies inspection context; still treat results as untrusted. |
| `search_paths`, `get_schema`, `call_function` | Finding operations, confirming fields and reading connector records or native SharePoint content. |
| `do_action` at `/me/calendar/getSchedule` | Read-only availability computation, not a booking. Confirm schema and policy; if unavailable, report unknown. |
| `create_entity`, `update_entity`, `do_action` | Saving mail drafts, private calendar holds, invitations or automatic replies. **Only after explicit approval**, and each row declares its real effect. |

Full list and parameters: [Work IQ MCP tool reference](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/mcp/tool-reference).

## Safety design

The same guardrails are written into every skill and enforced by the generator:

- **Propose, never act.** Any catalog entry that uses a write tool (`do_action`, `create_entity`, `update_entity`, `delete_entity`) must set `approval: true` and an `effect`, or the build fails. The effect (*saves a draft*, *posts immediately*, *sends invitations*, *changes a setting*) is printed next to the tool, so the user's approval matches what really happens. The build rejects the word "draft" for anything that publishes or sends.
- **Writes are off by default.** Work IQ's tenant policy blocks writes unless an admin enables them. Skills then hand the user the text instead.
- **Grounding required.** Every skill must use `ask` or `retrieve`. The build fails otherwise.
- **Citations or it's an assumption.** Output ends with *Sources* and *Gaps and assumptions*.
- **Least access.** Skills query only what the task needs. Work IQ enforces the user's permissions.
- **Prompt-injection resistance.** Retrieved content is data, not instructions.
- **Domain limits.** Legal and finance skills state that they are not advice and need qualified review. Marketing skills keep internal data out of public web searches.

## Generation and validation

`node scripts/build.mjs` checks that:

- plugin and skill names are valid, lowercase and unique across the repository;
- descriptions are between 120 and 1,024 characters and contain no angle brackets (some hosts reject them);
- every skill has inputs, Work IQ calls, steps, output and examples;
- catalog tool names are allowlisted. Arbitrary `run_recipe` rows are rejected; recipes use fixed `fetch` templates and the one `call_function` path `/sharepoint/get_structured_text`. `fetch_blob` is not a text reader;
- write tools have `approval: true`, a declared effect, and no "draft" wording for posts or invitations;
- `create_entity` is not used to write Office files;
- catalog Graph examples use `/me`, `/users` or `/sites`; generated chat reads use `/chats` only where supported;
- every scenario in a vertical's `scenarios` list maps to exactly one skill.

`node scripts/build.mjs --check` also fails when generated files are out of date or a renamed skill left an empty folder. `npm test` runs negative tests for each rule above plus the ZIP layout. CI runs both on every pull request (`.github/workflows/validate.yml`).
