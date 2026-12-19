# Installation

This guide covers each supported AI host. Every plugin installs the same way; replace `workiq-finance` with the plugin you want:

`workiq-finance`, `workiq-sales`, `workiq-service`, `workiq-legal`, `workiq-executives`, `workiq-marketing`.

The marketplace name is **`work-iq-business-skills`**, so plugin identifiers look like `workiq-sales@work-iq-business-skills`.

> **Upgrading from an earlier install?** The repository and marketplace were previously called `work-iq-cases`. Remove the old marketplace (for example `copilot plugin marketplace remove work-iq-cases --force`) and add `tolgaki/work-iq-business-skills` to pick up the new name.

- [Prerequisites](#prerequisites)
- [GitHub Copilot CLI](#github-copilot-cli)
- [VS Code with GitHub Copilot](#vs-code-with-github-copilot)
- [Claude Code](#claude-code)
- [Claude.ai and Claude Desktop](#claudeai-and-claude-desktop)
- [ChatGPT](#chatgpt)
- [Codex CLI](#codex-cli)
- [Gemini CLI](#gemini-cli)
- [Standard Agent Plugins and Agent Skills](#standard-agent-plugins-and-agent-skills)
- [Verify the install](#verify-the-install)
- [Update and remove](#update-and-remove)
- [Troubleshooting](#troubleshooting)

## Prerequisites

The skills need **Work IQ**, Microsoft's Model Context Protocol (MCP) server for Microsoft 365. MCP is the standard way AI assistants call external tools. Work IQ lets the assistant read your mail, meetings, Teams messages, files and people data, with your permissions.

You need:

1. **A Microsoft 365 work or school account** in a tenant where Work IQ is enabled. Check licensing and billing requirements in the [Work IQ CLI documentation](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/cli).
2. **Tenant admin consent for the Work IQ client your host uses.** Each host signs in with a different application, so consent for one does not cover another:

   | Host | What the admin approves |
   |---|---|
   | Local hosts (Copilot CLI, VS Code, Claude Code, Codex, Gemini CLI) | The Work IQ CLI application. See [ADMIN-INSTRUCTIONS.md](https://github.com/microsoft/work-iq/blob/main/ADMIN-INSTRUCTIONS.md). |
   | Claude.ai and Claude Desktop | Your organisation's own Entra app registration for the Claude connector. See [Connect and use Work IQ in Claude](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/claude). |
   | ChatGPT | The Work IQ in ChatGPT application. See [Set up Work IQ in ChatGPT](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/chatgpt-plugin). Requires ChatGPT Business or Enterprise. |

3. **Write operations enabled, if you want them.** Work IQ blocks every create, update, delete and action call by default. Reading works without this. To let skills save approved mail drafts, calendar holds or automatic replies, an admin must enable those operations in [Work IQ policy governance](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/mcp/policy-governance-mcp). Without it, skills give you the text to paste instead.
4. **Node.js 18 or later** for local hosts. The plugins start Work IQ with `npx -y @microsoft/workiq@1.0.1 mcp`. Use a supported Node LTS release. Building ZIPs also needs Windows `tar.exe` with ZIP support or `zip` and `unzip` on macOS/Linux.
5. **The AI host itself**, signed in.

Hosted chat apps (Claude.ai, ChatGPT) cannot run local commands. They connect to the hosted Work IQ endpoint, `https://workiq.svc.cloud.microsoft/mcp`, through a connector or plugin instead. Steps are below.

The first time a skill calls Work IQ, a browser window asks you to sign in to Microsoft 365. Complete it and return to the host.

## GitHub Copilot CLI

```shell
copilot plugin marketplace add tolgaki/work-iq-business-skills
copilot plugin install workiq-finance@work-iq-business-skills
```

Or inside an interactive session:

```text
/plugin marketplace add tolgaki/work-iq-business-skills
/plugin install workiq-finance@work-iq-business-skills
```

Restart the session. The plugin's `mcp.json` registers the `workiq` MCP server, and its skills appear in `/skills`.

To install straight from the repository without the marketplace:

```shell
copilot plugin install tolgaki/work-iq-business-skills:plugins/workiq-finance
```

Reference: [Work IQ quickstart for Copilot CLI](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/mcp/quickstart/github-copilot-cli) and [Copilot CLI plugin reference](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-plugin-reference).

> You can also install Microsoft's own `workiq@work-iq` plugin. It is not required, because each plugin here already registers Work IQ.

## VS Code with GitHub Copilot

Each plugin uses the portable [Agent Plugins](https://github.com/agentplugins/agent-plugins-spec) layout (`plugin.json`, `skills/`, `mcp.json`) that VS Code reads. Add this repository as a plugin source and install the plugin you need. Follow [Using plugins in Visual Studio Code](https://docs.github.com/en/copilot/how-tos/copilot-in-your-ide/customize-copilot/extend-copilot-with-tools-and-context/using-plugins) for the current menu path.

## Claude Code

```text
/plugin marketplace add tolgaki/work-iq-business-skills
/plugin install workiq-finance@work-iq-business-skills
```

Restart Claude Code. The plugin's `.mcp.json` starts Work IQ. Skills are namespaced by plugin, so you can call one directly, for example `/workiq-finance:close-variance-pack`.

Reference: [Claude Code plugins](https://docs.claude.com/en/docs/claude-code/plugins).

## Claude.ai and Claude Desktop

The Claude apps take skills as uploaded ZIP files and reach Work IQ through a custom connector.

1. **Connect Work IQ.** Your organisation registers an Entra app and adds Work IQ as a custom connector. Follow [Connect and use Work IQ in Claude](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/claude). The connector URL is `https://workiq.svc.cloud.microsoft/mcp`.
2. **Build the skill ZIPs.**

   ```shell
   git clone https://github.com/tolgaki/work-iq-business-skills
   cd work-iq-business-skills
   node scripts/package.mjs
   ```

   This writes one ZIP per skill to `dist/claude-skills/`.
3. **Upload.** In Claude, open **Customize > Skills** ([claude.ai/customize/skills](https://claude.ai/customize/skills/yours)), upload the ZIPs you want and switch them on. Skills also need code execution, which is turned on separately in **Settings > Capabilities**. On Team and Enterprise plans an owner may need to allow skills first.

Team and Enterprise owners can provision skills for the whole organisation from the admin settings.

## ChatGPT

ChatGPT reaches Microsoft 365 through Microsoft's official **Work IQ** plugin. These plugins add the skills on top.

1. **Install the Work IQ plugin.** Open **Plugins** in ChatGPT, find **Work IQ**, select **Install plugin** and sign in with your work account. An admin may need to consent first. See [Set up Work IQ in ChatGPT](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/chatgpt-plugin).
2. **Add the skills**, using one of these routes:
   - **ChatGPT desktop app (personal or repository marketplace).** Run `codex plugin marketplace add tolgaki/work-iq-business-skills`, or clone this repository (it contains `.agents/plugins/marketplace.json`). Restart the desktop app, open the **Plugins Directory**, choose **Work IQ Business Skills** and install the plugin.
   - **ChatGPT workspace, from GitHub (admins, recommended).** Open **Admin > Plugins**, choose **Add > Import marketplace** and enter `https://github.com/tolgaki/work-iq-business-skills`. ChatGPT reads `.agents/plugins/marketplace.json` and keeps the plugins in sync daily. See [Import and sync plugins from GitHub](https://developers.openai.com/codex/enterprise/plugin-management).
   - **ChatGPT workspace, from a ZIP (admins).** Run `node scripts/package.mjs`. In **Admin > Plugins**, choose **Add > Upload plugin** and select a ZIP from `dist/chatgpt/`. Then choose which workspace roles can use it. Workspace plugins stay inside your organisation.

The ChatGPT ZIPs leave out the local `mcp.json`, because ChatGPT uses the hosted Work IQ plugin.

Reference: [Package your plugin (OpenAI)](https://developers.openai.com/plugins/build/plugins).

## Codex CLI

```shell
codex plugin marketplace add tolgaki/work-iq-business-skills
```

Install the plugin from the Plugins Directory in the ChatGPT desktop app, or enable it for a repository in `.codex/config.toml`:

```toml
[plugins."workiq-finance@work-iq-business-skills"]
enabled = true
```

The plugin's `mcp.json` starts Work IQ locally. If your Codex build does not load plugin MCP servers, add Work IQ yourself:

```shell
codex mcp add workiq -- npx -y @microsoft/workiq@1.0.1 mcp
```

## Gemini CLI

Each plugin is also a Gemini CLI extension (`gemini-extension.json` plus `GEMINI.md`). Gemini CLI loads skills from an extension's `skills/` folder.

```shell
git clone https://github.com/tolgaki/work-iq-business-skills
gemini extensions install ./work-iq-business-skills/plugins/workiq-finance
```

For development, link the folder instead so edits apply straight away:

```shell
gemini extensions link ./work-iq-business-skills/plugins/workiq-finance
```

The extension registers the `workiq` MCP server. Check with `/mcp` and `/skills list` inside Gemini CLI.

Reference: [Gemini CLI skills](https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/skills.md).

> This installation targets Gemini CLI, not Gemini in the browser or Gemini Enterprise.

## Standard Agent Plugins and Agent Skills

From a clone, run `npm run package`. For a local [Agent Plugins 1.0](https://agent-plugins.org/) host, extract `dist/standard/workiq-finance.zip` and register the folder containing `plugin.json` using the host's plugin installer. Check `mcp.json` before enabling local command execution. Hosted clients need their own approved Work IQ connection instead.

For an [Agent Skills](https://agentskills.io/) host without plugin support, copy an entire `plugins/workiq-finance/skills/<skill>` folder, including `references/`, into its skills directory. Configure Work IQ separately. Do not install both copies of the same skill.

## Verify the install

Ask:

```text
List the skills in Work IQ Finance. Show the decision check and recipe
parameters for close-variance-pack. Do not read my data or run the recipe.
```

This checks skill discovery, not data access. Substitute a skill from the installed plugin. Then try a [worked example](showcase.md) with an approved source you can verify. Check that the host cites the correct record. Check separately for `run_recipe` and `wiqr/1.1` support; otherwise stay with direct tools. See [recipe setup and dry runs](recipes.md).

## Update and remove

| Host | Update | Remove |
|---|---|---|
| Copilot CLI | `copilot plugin update workiq-finance` | `copilot plugin uninstall workiq-finance` |
| Claude Code | `/plugin marketplace update work-iq-business-skills` | `/plugin uninstall workiq-finance@work-iq-business-skills` |
| Codex and ChatGPT desktop | `codex plugin marketplace upgrade work-iq-business-skills` | Uninstall from the Plugins Directory |
| Gemini CLI | `gemini extensions update workiq-finance` | `gemini extensions uninstall workiq-finance` |
| Claude.ai | Upload the new ZIP | Delete the skill in **Customize > Skills** |

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Skill says Work IQ is not connected | MCP server not running or not signed in | Run `npx -y @microsoft/workiq@1.0.1 mcp` once in a terminal to see errors. Complete the browser sign-in. |
| Sign-in fails with a consent error | Tenant admin has not consented to the client your host uses | Ask your admin to approve the right application. See the table in [Prerequisites](#prerequisites). |
| An approved draft, hold or automatic reply fails with a policy error | Work IQ blocks writes by default | The skill gives you the text to paste. To allow the write, an admin enables that operation in [policy governance](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/mcp/policy-governance-mcp). |
| Output says it saw only part of your mail or calendar | Work IQ returns at most 100 items per call | Give a shorter date window or a specific folder or person. |
| `npx` not found | Node.js missing | Install Node.js 18 or later. |
| Work IQ tools listed twice | Several plugins register `workiq` | Verify server identity and signed-in account. Use only the approved connection for the task. |
| Results are thin or empty | Content is outside your permissions or search scope | Name the file, site, person or date range in your request. |
| Skill doesn't trigger | Request too vague for routing | Name the task ("build the variance pack") or call the skill by name. |

For Work IQ issues, see the [Work IQ repository](https://github.com/microsoft/work-iq) and its support guidance.
