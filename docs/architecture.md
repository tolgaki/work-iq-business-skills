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

Every plugin folder carries the manifests each host looks for. The skills are shared, so behaviour is the same everywhere.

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

`scripts/package.mjs` adds two upload formats:

- `dist/claude-skills/<skill>.zip` for Claude.ai and Claude Desktop.
- `dist/chatgpt/<plugin>.zip` for ChatGPT workspaces. It drops `mcp.json`, because ChatGPT uses the hosted Work IQ plugin, and adds a `.codex-plugin/plugin.json` overlay for upload paths that need it.

## How a skill uses Work IQ

Each skill has a **How Work IQ improves this skill** table that names the tools to call and gives example requests. The main tools are:

| Tool | Used for |
|---|---|
| `ask` | Questions answered by Microsoft 365 Copilot over your data, with citations. Most skills start here. |
| `retrieve` | Grounding passages with source metadata, when the skill needs to quote or compare. |
| `fetch`, `fetch_blob` | Reading a specific email, event, chat or file in full before relying on it. |
| `discover` | Finding connected business systems (CRM, ticketing, billing) exposed through Copilot connectors. |
| `call_function` | Graph functions such as free/busy lookups. |
| `create_entity`, `update_entity`, `do_action` | Creating drafts, events or automatic replies. **Only after explicit approval.** |

Full list and parameters: [Work IQ MCP tool reference](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/mcp/tool-reference).

## Safety design

The same guardrails are written into every skill and enforced by the generator:

- **Propose, never act.** Any catalog entry that uses a write tool (`do_action`, `create_entity`, `update_entity`, `delete_entity`) must mark it `approval: true`, or the build fails. The skill text tells the host to wait for approval of that specific action.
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
- Work IQ tool names are real;
- write tools are approval-gated.

`node scripts/build.mjs --check` also fails when generated files are out of date. CI runs it on every pull request (`.github/workflows/validate.yml`).
