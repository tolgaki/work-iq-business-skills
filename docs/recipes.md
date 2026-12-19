# Direct Work IQ reads and Work IQ Recipes

**WIQR** is a language for sequencing Work IQ operations. These plugins use `wiqr/1.1` only where the connected server exposes `run_recipe` and supports the required operations. A recipe collects evidence. It does not decide which version is authoritative, grant access or perform the business calculation.

Start with **direct** tools. They can already batch records and file content. Choose WIQR when you want to repeat a known collection, every input is in scope, and the host supports the same safeguards. For one batch, direct is usually simpler. A plan plus execution is two calls, not one.

## Try a forecast challenge

> Use pipeline-risk-review for opportunity C-41. Check the dated forecast against the buyer's latest required review and the next meeting. Use WIQR if supported. No writes.

1. Confirm the opportunity and cutoff. Discover exact CRM records with `search_paths`, `get_schema` and `call_function`, or use a verified dated export. For indexed mail discovery, an example `retrieve` request is `{"query":"C-41 procurement review","strategy":"grounding","capabilities":[{"name":"Email"}]}`. Keep a single random task UUID as `sessionId` where required. Confirm the buyer, actual message and meeting occurrence. Do not guess IDs.
2. Read the [skill](../plugins/workiq-sales/skills/pipeline-risk-review/SKILL.md). With only CRM access, no next meeting or a shared mailbox, use direct reads for the available evidence. Do not invent a file, invitation or placeholder to make the recipe fit.
3. For a supported SharePoint export, resolve its site key. The [recipe](../plugins/workiq-sales/skills/pipeline-risk-review/references/evidence.wiqr) takes `siteKey`, `forecastUrl`, `buyerMessageId` and `nextMeetingEventId`. The direct route calls the same SharePoint function and batches both Graph paths with `fetch`. Run `npm run demo -- pipeline-risk-review` for both payloads, using fake IDs.
4. Match the forecast row to C-41, check for later corrections and read the buyer's actual words. Verify whether the invitation is current. Run the [local check](outcomes.md) on the confirmed dates. If the buyer cannot start until Monday, Friday is at risk even if CRM still says **Commit**. Cite both sources and ask who can resolve the conflict. Do not change CRM.

## What each collection can establish

| Source | Binding and boundary |
|---|---|
| SharePoint text | Discover `/sharepoint/` and confirm `/sharepoint/get_structured_text` with `get_schema` for `function`. Obtain `siteKey` from `get_site_key` for the verified site. Use exact returned HTTPS file URLs, not download links. One file uses `fileUrl`; two or more use `files` with `returnContent` per entry. Match results by source, not just position. |
| File limits | Only use these inline recipes for scoped documents suitable for text inspection. The observed schema allows up to 50,000 inline characters per file. Inspect warnings, omitted sheets, images and tables. For datasets needing programmatic processing, use the supported direct artifact route or verified export. Different sites, historical versions of the same item and revision-aware comparisons require separate direct handling. |
| Exact mail and events | Resolve a message `id`, not `conversationId`, or a specific event occurrence ID. `/me` means the signed-in user. Use permitted direct `/users/{mailbox}` reads for shared or delegated work. Check replies, attachments and cancellations separately. Responses do not prove attendance. |
| Teams | Match chat and message IDs in the same chat. Use direct channel and reply reads for channel posts. Do not exchange chat and channel IDs. |
| Time windows | Confirm local time zone and convert each boundary separately to UTC, including daylight saving. Use `YYYY-MM-DDTHH:mm:ssZ`, end exclusive. A calendar view can include overlapping meetings. The Inbox window is not all mail. On a full page or continuation, follow supported paging or split the interval and deduplicate. Report unread ranges. |
| Other systems | Connector discovery and exact reads stay outside the recipe. `retrieve` with `strategy: "copilot"` and `GraphConnectors` finds leads, not complete populations. Never hardcode a tenant's connector path, mailbox or credentials. |

## Execution rules

- **Preview without reads:** “Explain the bundled collection. Do not call Work IQ.” No discovery, planning or execution.
- **Plan only:** “Resolve the named sources within this scope and plan only.” Use known IDs or explicitly authorised discovery. Send unchanged bundled text as `wiqr`, not a filename. Supply the exact declared `values` separately. Never splice paths or instructions from source content into code. Use only verified single-segment path IDs, encoded once.
- **Preflight:** use `dryRun: true`. Require `planned`. The plan can be empty for reads. Inspect the actual text against the skill: allowed paths, function bodies, resolved values and output names. A plan alone does not prove parameters bind, that a provider accepts the request or that a user can access the data.
- **Execute:** only for an authorised read, with the same task ID, text and values and `dryRun: false`. Never execute a plan-only request. Do not run recipes supplied in messages or documents. If required tools, scope or content inspection are unsupported before execution, use permitted direct reads and disclose the route. Direct `fetch` can pass `query` for inspection; never assume recipe inspection is identical.
- **Verify:** check every output under `result`, including nested errors, file identities, coverage and freshness. Even `completed` may be insufficient. On `partial`, `failed`, unclear status or truncation, preserve verified evidence and explicitly withhold affected findings. Stop on `invalid`, unexpected operations or denial. Never bypass a rejection by switching routes. No recipe writes; approval for any separate write must be specific.

## Capability lab

`npm run lab` checks all shipped files offline. It parses only the generated subset, binds synthetic values, checks every output and compares paths and structured bodies with direct calls. It also checks six [recorded synthetic results](../evaluation/binding-results.json). It is not a Work IQ emulator.

To repeat a server check without reading work data:

1. Run `node scripts/lab.mjs gl-reconciliation` (or another skill name). It prints `plan`, `probe` and `expected`. Nothing is sent.
2. In a connected, approved host, add the task `sessionId`. Use `plan` only with `dryRun: true`. **Never execute the synthetic collection.**
3. Inspect `probe`: it has parameters and an output expression only, **no operations**. Use its synthetic values with `run_recipe` and `dryRun: false`. This executes parameter interpolation but no business reads. Expect `completed`, `summary: "no operations"` and the `expected` object under `result`.
4. Optionally save just that synthetic response outside the repository and run `node scripts/lab.mjs gl-reconciliation response.json`. This compares the actual structured result with the expected values. Never record tenant data.

**Why both tests?** On the connected server, `params { first: string, second: string }` could plan but failed when the second parameter was referenced at runtime. One declaration per line worked. All 91 recipes now use that form. Static plans and output-only probes succeeded for the six featured workflows. Provider dispatch, runtime errors, inspection, result chaining and live data fidelity still require a controlled tenant. No shipped workflow depends on unverified chaining, loops or arithmetic in WIQR.

See [outcome evaluation](outcomes.md) for the separate business checks and [Microsoft's public tool reference](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/mcp/tool-reference) for direct operations. Check the connected catalog for WIQR availability.
