# Review and fix list

## Version 1.3: from metadata to evidence

The earlier static checks missed a binding failure. See [the capability lab](recipes.md#capability-lab) for the reproduction and [controlled outcome checks](outcomes.md) for what was measured. The paired fetch implementation described below is historical.

## Version 1.1: evidence before conclusions

GPT-6.3 Astra and Claude Opus 5.5 reviewed the `9e70056` baseline independently for strengths and failure modes, then challenged each other's findings. Both agreed on the goal: **the same standard of evidence and explicit gaps for each job, not identical calls on every host**. This is an engineering review, not professional certification.

Both rejected a mandatory two-read quota. A policy question might need one authoritative source; a ledger reconciliation might need hundreds. The generated pair is an optional shortcut. The review also corrected an early interpretation: WIQR means Work IQ Recipes, not a remote server.

| Priority | Finding | Resolution |
|---|---|---|
| P0 | Search passages cannot establish completeness. | Require authoritative records, cite versions and label partial coverage. Each skill has a separate decision check. |
| P0 | Recipes can mutate data; not every server offers them. | Generate only paired exact `fetch` calls. Keep direct paths and test bindings. Require inspection and planning before execution. |
| P0 | Windows line endings broke freshness checks and ZIP tests were skipped. | Normalise CRLF at comparison, build with Windows `tar.exe` or Unix `zip`, inspect every archive and run both CI platforms. |
| P1 | Unread inbox filters and free/busy calls had the wrong shape. | [Order date filters first](https://learn.microsoft.com/en-us/graph/api/user-list-messages#using-filter-and-orderby-in-the-same-query). Use the [getSchedule action](https://learn.microsoft.com/en-us/graph/api/calendar-getschedule), not a function. Delegated absence handoffs are text-only. |
| P1 | A sample hit could stand in for audit coverage; summaries could imply signature clearance. | Reconcile the source population and sample ([AS 1105.10](https://pcaobus.org/oversight/standards/auditing-standards/details/AS1105)). Require a verified full comparison and counsel review. Track actual signature evidence separately. |
| P1 | Stage was mistaken for [forecast category](https://learn.microsoft.com/en-us/dynamics365/sales/capture-forecast-category-opportunity); wall time could stand in for SLA time. | Require dated currency and rollup rules, buyer evidence, and separate system clocks with [service calendars](https://learn.microsoft.com/en-us/dynamics365/customer-service/administer/change-schedules) and pause status. |
| P1 | Registration opt-in missed [subsequent withdrawals](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/direct-marketing-guidance/respect-peoples-preferences/). | No Outlook recipient list. Use recipient-free templates and recheck suppression on the approved platform. |
| P2 | Missing jobs after meetings, incidents and contract routing. | Added decision recheck, incident action verification and signature status tracking. |

**Limits:** the connected `run_recipe` server accepted representative `wiqr/1.1` static plans covering all four path types. An output-only exercise verified parameter interpolation without reading tenant data. These checks do not establish runtime permissions, content fidelity or live host routing. The [walkthroughs](showcase.md) are synthetic acceptance cases, not live test results. Local policies, jurisdiction and professional review still control.

## Earlier review (historical baseline)

This page records the December 2026 review of the six plugins and what changed because of it.

## How the review worked

Two AI reviewers on different models examined the same frozen copy of the repository (commit `e22b395`) without seeing each other's work: **GPT-6.2 Astra** and **Claude Opus 5.5**. Each one then cross-examined the other's findings and had to confirm, correct or reject every claim with evidence. A third pass, the reconciliation, checked the disputed claims and the reproductions independently and merged duplicates.

- 33 candidate issues in the first round, plus 2 found during cross-examination.
- 21 confirmed results after merging duplicates, and 4 open risks.
- No claim was disproved. Most disagreements were about severity.

"Confirmed" means the issue was shown by running the code or by a complete argument from the code and the vendor documentation. "Open risk" means it is plausible but needs a live test to settle.

## Confirmed findings and fixes

| # | Severity | Finding | Fix |
|---|---|---|---|
| R1 | P1 | Four skills asked you to approve a "draft" Teams post or meeting invite. In Microsoft Graph, channel posts publish immediately and meetings with attendees send invitations. | Every write now declares its real effect, which is printed next to the approval. The build rejects "draft" wording for posts and invitations. Skills default to giving you text to paste. |
| R2 | P2 | Mail, calendar and chat reads ignored Work IQ's limits (25 items by default, 100 at most, 10 chat messages) and could silently miss items. | Shared rule: bound each read by folder and date window, use `$top=100`, and report any uncovered range. |
| R3 | P2 | Inbox triage read the whole signed-in mailbox instead of the Inbox, and the assistant's mailbox instead of the executive's. | Reads `/mailFolders/inbox`, or `/users/{exec}/…` for delegates, and states whose mailbox was read. |
| R4 | P2 | 28 rows used `discover`, which is not in the Work IQ tool reference and does not read records. | Removed from every skill. Connector data now comes from `retrieve` with `GraphConnectors`, or `search_paths` and `call_function`. The build rejects `discover`. |
| R5 | P2 | 27 rows "read" Word, Excel and PDF files with `fetch_blob`, which returns Base64 bytes a model can't read. | All files, including logs and CSV, are read with `ask` (`fileUrls`) or `retrieve`. Signature checks say "comparison incomplete" if a file can't be read. The build rejects `fetch_blob` entirely. |
| R6–R12 | P3 | Skill-specific Work IQ misuse: `search_paths` used to find a channel; `create_entity` used to save Word files; replies created as new mail; calendar dates sent without a time zone offset; one message treated as a whole thread; tracked changes delivered only as a table; RFP grades without an "Unknown" option. | Each skill corrected. Shared rules now cover threads, attachments and time zone offsets. |
| R13 | P3 | The freshness check failed on Windows because of backslash paths. | Paths are normalised. |
| R14 | P3 | Renaming a skill left an empty folder that produced an empty ZIP. | Empty folders are pruned and detected by `--check`; packaging skips them. |
| R15 | P3 | ChatGPT ZIPs had `plugin.json` inside a subfolder. | `plugin.json` is now at the ZIP root. |
| R16 | P3 | The approval check accepted `"false"` and missed the write-capable `run_recipe` tool. | Requires `approval === true`; `run_recipe` is rejected. |
| R17 | P3 | Nothing checked that every slide scenario had exactly one skill. | Each vertical lists its scenarios; the build checks one-to-one coverage. |
| R18–R20 | P3 | ChatGPT listings claimed read-only; packaged READMEs linked outside the package; ZIPs lacked the MIT notice. | Capabilities reflect writes; links are absolute; `LICENSE` ships in every plugin and ZIP. |
| R21 | P3 | Installation guide errors: one admin-consent link for all hosts, wrong Claude and ChatGPT upload screens, no mention that writes are blocked by default. | Corrected per host, with a write-policy prerequisite and troubleshooting rows. |

Every rule above has a regression test in `scripts/validate.test.mjs`.

## Open risks

These need a live check in a real tenant or host:

- **Default path policy.** Some tenants may block paths that other tenants allow. Skills now use `/me`, `/users` and `/sites` paths and run `search_paths` first.
- **Copilot CLI per-skill marketplace paths.** The Copilot marketplace lists skill paths per plugin, as Microsoft's own Work IQ marketplace does. Their resolution is untested in a live install.
- **Routing between plugins.** Similar skills in different plugins may still be confused. 45 skills now carry a "Not for" line naming the right skill.
- **Tool parity.** The local Work IQ server and the hosted endpoint may expose different tools. Skills report a missing tool as a gap.

## Improvements made alongside the fixes

- Nine new skills: `accruals-review`, `cash-position-brief`, `mutual-action-plan`, `deal-desk-brief`, `customer-health-digest`, `contract-renewal-radar`, `privacy-impact-intake`, `town-hall-follow-up` and `claims-substantiation-check`.
- Sharper descriptions that name the persona, and "Not for" routing hints across plugins.
- `retrieve` calls scoped to the right sources (`Email`, `Meetings`, `TeamsMessages`, `OneDriveAndSharePoint`, `People`, `GraphConnectors`).
- `fetch` calls pass `query`, which turns on Work IQ's protection against instructions hidden in email and calendar content.
- ChatGPT workspaces can import this repository directly from GitHub.
