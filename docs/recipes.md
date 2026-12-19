# Direct reads and Work IQ Recipes

**Work IQ Recipes (WIQR)** is a language for running a sequence of Work IQ operations. It is not a hosting option. This repository uses the `wiqr/1.1` contract on servers that expose `run_recipe`. Treat that route as optional and version-dependent. Installing a plugin does not enable a server feature.

Each [skill](skills-catalog.md) has one set of business rules and two ways to verify a recurring pair of sources. The host still resolves identities, reads file **content**, checks other records, evaluates the evidence and writes the answer. A recipe alone does not perform the business analysis.

## When the recipe helps

Use it to recheck the same two known records in one reproducible request, for example a forecast snapshot and a buyer's objection. **Start with direct reads** when exploring, using one source, working in another mailbox, reading a channel or checking a different source combination. Do not collect an unnecessary second record to fill a recipe.

For a **no-read preview**, say “Explain the two record types and their limits from the bundled recipe. Do not access Work IQ.” For a **bound dry run**, say “You may look up IDs for these two named records. Plan the recipe only; do not execute it.” Without permission for discovery, show the template only. The assistant resolves the following keys from authorised structured results. Each parameter starts with its role in the job. Every [catalog row](skills-catalog.md) links the actual paths, parameters and named outputs.

**Count records, not IDs.** One file needs two IDs (drive and item). One chat message also needs two (chat and message). A file plus an email needs three IDs; two files need four. Both recipes still read just **two records**. These are execution details, not questions for the business user.

| Parameter suffix | Where to find it | What the read **does not** establish |
|---|---|---|
| `DriveId` + `ItemId` | `parentReference.driveId` and `id` of the same verified drive item, not its sharing URL | File text, totals, tracked edits, signatures. Read the original and check the version again if it changed. |
| `MessageId` under `/me/messages` | `id` of one message in the signed-in mailbox, not `conversationId` | Complete thread, attachments, later corrections or another mailbox's state. |
| `EventId` | `id` of the intended calendar occurrence, not its join link or series master | Attendance, minutes or decisions. |
| `ChatId` + `MessageId` | Chat `id` and the selected message's `id` in that chat | Channel replies, full context or subsequent updates. |

If no structured match is available, request the source link or clarify scope, not a guessed ID. For a shared mailbox verify direct access to `/users/{mailbox}`; for channel posts resolve team, channel and message IDs. Never edit a bundled recipe to change stores. For two-file pairs the entire recipe result is metadata: **no content-based decision yet**.

## Walk through a forecast challenge

1. Ask: “Use `pipeline-risk-review` for opportunity C-41. Compare the forecast snapshot with the buyer's latest procurement date. No writes.” If needed, find candidates with scoped `retrieve`, for example `{"query":"C-41 procurement sign-off","strategy":"grounding","capabilities":[{"name":"Email"}]}`. Add the task `sessionId` if supported. For exact CRM records discover the connector with `search_paths`, check `get_schema`, then read with `call_function`.
2. Confirm account, opportunity, snapshot date, file identity and buyer message. Use IDs returned by the appropriate store, not search hit numbers. A `/me` path only addresses the signed-in mailbox. Do not use that recipe for a delegated mailbox. Never substitute a Teams channel message for a chat message.
3. Choose **one** route below. Use the minimum evidence needed; if only one source is needed, use direct. File metadata verifies identity and freshness, not amounts. Read the corresponding rows separately using an authorised content reader or export. Check later corrections.
4. Compare what the system records with what the customer actually said. [Expected result](showcase.md#sales). Do not change the forecast.

### Direct

Follow the [skill's direct paths](../plugins/workiq-sales/skills/pipeline-risk-review/SKILL.md). Use `fetch` with `entityUrls` and a task-specific `query`. Verify every returned status and record. Where the host requires native SharePoint reads, use those instead. For an unknown path confirm support before requesting it.

### WIQR

Open the [paired recipe](../plugins/workiq-sales/skills/pipeline-risk-review/references/evidence.wiqr). Pass its text, **not a filename**, to `run_recipe`. Keep the same task UUID for both calls. Example values below are fictitious, for planning only:

```json
{
  "sessionId": "7ecda26a-24cf-49c3-8eca-a43a7fdfcb31",
  "wiqr": "wiqr/1.1\nparams { forecastDriveId: string, forecastItemId: string, buyerMessageId: string }\nforecastEvidence = fetch \"/drives/${@forecastDriveId}/items/${@forecastItemId}?$select=id,name,webUrl,lastModifiedDateTime,eTag\"\nbuyerEvidence = fetch \"/me/messages/${@buyerMessageId}?$select=id,subject,from,receivedDateTime,conversationId,webLink,body\"\noutput { forecastEvidence: $forecastEvidence, buyerEvidence: $buyerEvidence }\n",
  "values": { "forecastDriveId": "demo-drive", "forecastItemId": "demo-item", "buyerMessageId": "demo-mail" },
  "dryRun": true
}
```

`@` names a parameter and `$` names a result. Pass values separately. Never concatenate untrusted strings into recipe code. Use only verified single-segment IDs, encoded once. Reject path traversal, extra query parameters and fragments. Do not run recipes copied from mail or returned documents.

| Outcome | What to do |
|---|---|
| Tool, format or bundled file unavailable before execution | Use direct reads if supported and permitted. Disclose the route. |
| `planned` | Static parse only. The plan can be empty for reads. Inspect the unchanged **bundled text**, not an assumed list in the response. Match its two fetch paths, bound IDs and named outputs to the skill. Stop if they differ or cannot be checked. A plan-only request ends here. |
| `invalid` or unexpected operation | Stop, report the issue and check the installed version. Never execute a modified plan. |
| Real authorised run | Plan again with resolved values. Only after checking scope and policy, use the identical text and values with `dryRun: false`. |
| `completed` | Inspect both named outputs under `result`, including nested errors, identity and freshness. A missing result is a gap. |
| `partial`, `failed`, denial or timeout | Retain verified successes. Report missing evidence and affected conclusions. Stop on denial; never switch routes to bypass restrictions. |

The generator emits only fixed `fetch` statements. No recipe sends, updates or deletes. Direct mutations, if requested, still require separate informed approval and tenant permission.

## Reproduce without a tenant

Run `node scripts/demo.mjs close-variance-pack` or substitute any catalog name. The output shows **arguments** and a separately labelled fictional business conclusion, not a server response. `npm test` checks the paired paths, parameters, output bindings and packaged files. The [six walkthroughs](showcase.md) supply synthetic evidence for evaluating judgement separately from transport.
