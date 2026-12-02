# Adversarial review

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
