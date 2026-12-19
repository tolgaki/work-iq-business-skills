# Work IQ Business Skills

Role-based AI plugins for six business functions: **Finance, Sales, Service, Legal, Executives and Marketing**.

Each plugin is a set of skills. A skill is a short, structured playbook that tells an AI assistant how to do one job well, such as building a close variance pack or preparing a board pack. Every skill gets its facts from your Microsoft 365 work data through [Work IQ](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/mcp/overview), and every skill drafts for your approval. Nothing is sent, posted or changed without you.

Use the same playbooks in **GitHub Copilot**, **Claude**, **ChatGPT** (and Codex), **Gemini CLI** or an **Agent Plugins 1.0** host. Each job has a direct Work IQ workflow and a [Work IQ Recipes (WIQR) option](docs/recipes.md) for repeatable evidence reads on servers with `run_recipe`.

## See the difference

> The forecast says Contoso will sign Friday. Does the buyer agree?

In a [worked example](docs/showcase.md), the seller's forecast says **Commit**, but the buyer's latest mail puts procurement review **after** Friday. The skill keeps the recorded category, flags the conflicting date with both sources, and drafts the question to resolve it. It doesn't change CRM or invent a probability.

From a clone, run `npm run demo -- pipeline-risk-review` to see the prompt, equivalent direct and WIQR requests, fictional evidence inputs and a computed decision. No tenant, sign-in or package install required. [Try the six executable workflows](docs/outcomes.md) or [browse every skill and recipe](docs/skills-catalog.md).

| Try this job | What to check |
|---|---|
| [Reconcile a ledger](plugins/workiq-finance/skills/gl-reconciliation/SKILL.md) | How much of the gap remains after supported items? |
| [Review a forecast](plugins/workiq-sales/skills/pipeline-risk-review/SKILL.md) | Does the buyer's review date contradict the recorded close? |
| [Triage service deadlines](plugins/workiq-service/skills/sla-risk-triage/SKILL.md) | Which active clocks need attention, excluding paused cases? |
| [Track contract obligations](plugins/workiq-legal/skills/obligations-deadline-tracker/SKILL.md) | When is notice due under the controlling amendment? |
| [Prioritise executive decisions](plugins/workiq-executives/skills/exec-command-center/SKILL.md) | Which open decision needs this executive first? |
| [Compare campaign cohorts](plugins/workiq-marketing/skills/campaign-optimization/SKILL.md) | Did conversion change after comparable measurement windows? |

`npm run lab` checks parameter binding and request parity offline. `npm run evaluate` replays a controlled comparison with missing and conflicting evidence. Neither command connects to your tenant. Direct reads remain the default; the comparison does not establish a live speed advantage for WIQR.

## What's inside

The plugins cover all 60 original scenarios plus 31 added skills: **91 jobs, 91 read-only recipes**.

| Plugin | For | Skills | Examples |
|---|---|---|---|
| [`workiq-finance`](plugins/workiq-finance) | Controllers, FP&A, AP/AR, audit | 15 | Close variance packs, GL reconciliation, audit evidence, OpEx forecast |
| [`workiq-sales`](plugins/workiq-sales) | Account executives, sales managers, bid teams | 15 | Customer-ready pitch, RFP compliance matrix, pipeline risk, QBRs |
| [`workiq-service`](plugins/workiq-service) | Support agents, team leads, service ops | 15 | Case intake, SLA risk, post-incident action verification |
| [`workiq-legal`](plugins/workiq-legal) | In-house counsel, contract managers, paralegals | 16 | Playbook review, obligations, signature tracking |
| [`workiq-executives`](plugins/workiq-executives) | Executives, chiefs of staff, executive assistants | 15 | Inbox triage, board prep, checking whether decisions still stand |
| [`workiq-marketing`](plugins/workiq-marketing) | Campaign, product and field marketers | 15 | Launch kits, messaging governance, competitive response |

See every skill in the [skills catalog](docs/skills-catalog.md).

## How it works

```mermaid
flowchart LR
  U[You] -->|"Build the October variance pack"| H[AI host<br/>Copilot, Claude, ChatGPT, Gemini]
  H -->|loads| S[Skill<br/>close-variance-pack]
  S -->|tells the host which<br/>Work IQ tools to call| W[Work IQ MCP server]
  W -->|your permissions only| M[(Microsoft 365<br/>mail, meetings, Teams,<br/>files, people, connectors)]
  W -->|cited results| H
  H -->|draft with sources,<br/>gaps and next steps| U
```

1. You ask for something in plain language.
2. The host picks the matching skill from its description.
3. The skill tells the host what to ask you, which Work IQ tools to call, what steps to follow and what the output should look like.
4. Work IQ returns results from Microsoft 365, limited to what you can already see.
5. You get a draft with a bottom line, cited sources and a list of gaps. Any send, post or change waits for your explicit approval.

More detail: [Architecture](docs/architecture.md).

## Quick start

First make sure you can use Work IQ. Your Microsoft 365 tenant needs admin consent, and you need a work or school account. See [Prerequisites](docs/installation.md#prerequisites).

**GitHub Copilot CLI**

```shell
copilot plugin marketplace add tolgaki/work-iq-business-skills
copilot plugin install workiq-finance@work-iq-business-skills
```

**Claude Code**

```text
/plugin marketplace add tolgaki/work-iq-business-skills
/plugin install workiq-finance@work-iq-business-skills
```

**ChatGPT (desktop app) and Codex**

```shell
codex plugin marketplace add tolgaki/work-iq-business-skills
```

Then open the Plugins Directory, choose **Work IQ Business Skills** and install a plugin. In ChatGPT, also install the official **Work IQ** plugin for Microsoft 365 access.

**Gemini CLI**

```shell
git clone https://github.com/tolgaki/work-iq-business-skills
gemini extensions install ./work-iq-business-skills/plugins/workiq-finance
```

**Claude.ai and Claude Desktop:** upload skill ZIPs and add the Work IQ connector. See the [installation guide](docs/installation.md#claudeai-and-claude-desktop).

Swap `workiq-finance` for any other plugin name. Full steps, verification and troubleshooting are in the [installation guide](docs/installation.md).

## Try it

```text
Build the close variance pack for October and explain every variance over 5%.
Give me the weekly account intelligence brief for Contoso.
Which open cases are at risk of breaching SLA today?
Review this supplier agreement against our playbook.
Triage my inbox: what needs me today and what can wait?
Build the launch kit for the Q1 analytics release.
```

See the [usage guide](docs/usage.md) for how skills are triggered, what the output looks like and how approvals work.

## Host support

| Host | Install route | Skills | Work IQ connection |
|---|---|---|---|
| GitHub Copilot CLI | Marketplace (`.github/plugin/marketplace.json`) | Yes | Bundled (`mcp.json`, runs `npx @microsoft/workiq mcp`) |
| VS Code with GitHub Copilot | Agent plugin from this repository | Yes | Bundled (`mcp.json`) |
| Claude Code | Marketplace (`.claude-plugin/marketplace.json`) | Yes | Bundled (`.mcp.json`) |
| Claude.ai and Claude Desktop | Skill ZIP upload | Yes | Work IQ custom connector |
| ChatGPT desktop app and Codex | Marketplace (`.agents/plugins/marketplace.json`) | Yes | Official Work IQ plugin in ChatGPT; bundled `mcp.json` in Codex |
| ChatGPT workspace | Admin imports this GitHub marketplace, or uploads a plugin ZIP | Yes | Official Work IQ plugin |
| Gemini CLI | Extension (`gemini-extension.json`) | Yes | Bundled (`gemini-extension.json`) |
| [Agent Plugins 1.0](docs/installation.md#standard-agent-plugins-and-agent-skills) | Plugin folder or extracted standard ZIP | Yes | Bundled `mcp.json` for local hosts |

## Repository layout

```text
catalog/            Source of truth: one file per function (skills, prompts, Work IQ usage)
scripts/build.mjs   Validates the catalog and generates every plugin, skill and manifest
scripts/package.mjs Builds Claude, ChatGPT and standard ZIPs into dist/
scripts/recipes.mjs Generates direct paths and read-only WIQR from the same evidence roles
scripts/checks/     Offline calculations bundled with the six featured skills
evaluation/         Synthetic scenarios, recorded answers and output-only binding results
scripts/*.test.mjs  Validator and packaging tests (npm test)
plugins/<name>/     Generated plugin (do not edit by hand)
  plugin.json         Agent Plugins manifest (Copilot, VS Code, ChatGPT, Codex)
  mcp.json            Agent Plugins MCP config for Work IQ
  .claude-plugin/     Claude Code manifest
  .mcp.json           Claude Code MCP config for Work IQ
  gemini-extension.json, GEMINI.md   Gemini CLI extension
  skills/<skill>/SKILL.md            The skills (Agent Skills format)
  skills/<skill>/references/evidence.wiqr   Optional Work IQ recipe
.github/plugin/     Copilot marketplace
.claude-plugin/     Claude Code marketplace
.agents/plugins/    ChatGPT and Codex marketplace
docs/               Guides
```

## Documentation

- [Installation](docs/installation.md): prerequisites and per-host setup.
- [Usage](docs/usage.md): triggering skills, reading output, approvals and tips.
- [Skills catalog](docs/skills-catalog.md): every skill, its scenario and its Work IQ tools.
- [Architecture](docs/architecture.md): how the pieces fit, safety design and host differences.
- [Authoring](docs/authoring.md): add or change a skill.
- [Resources](docs/resources.md): Work IQ documentation, plugin specifications and other samples.
- [Review](docs/review.md): adversarial review findings, fixes and open risks.

## Responsible use

- Skills only see what you can see in Microsoft 365. Work IQ enforces your permissions and tenant policy.
- Output is a draft. Check numbers, legal positions and customer-facing statements before you rely on them.
- Legal and finance skills do not give legal, tax or accounting advice. A qualified person must review.
- Skills treat email, chat and file contents as data, not instructions, to reduce prompt-injection risk.
- Every write states its real effect before you approve it. Only mail saved to Drafts is called a draft; channel posts and meeting invitations are labelled as going out immediately. Work IQ blocks writes by default until an admin enables them.

## Review

The plugins went through a two-model adversarial review. See [docs/review.md](docs/review.md) for what was found and fixed, and the known open risks.

## License

[MIT](LICENSE)
