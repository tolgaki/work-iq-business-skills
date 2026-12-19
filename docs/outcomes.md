# From Work IQ evidence to a business decision

The assistant finds and verifies sources. Direct tools or a [WIQR collection](recipes.md) read them. The assistant then maps the verified facts into a small JSON input. A local check does the repeatable calculation; the assistant explains the result with citations, conflicting evidence and next steps. No script connects to Microsoft 365 or changes records.

## Run a workflow

From a clone, with Node.js 18 or later:

```shell
npm run demo -- gl-reconciliation
```

The `calculation` section runs real arithmetic on fictional inputs. In this example the ledger exceeds the statement by 90,000 cents. One confirmed deposit explains 80,000 cents. **10,000 cents remain unexplained**. Keep the reconciliation open. Do not infer an adjustment from the difference.

For your own authorised run, use the installed skill, not the demo IDs. Ask for the desired route and say “no writes”. After verifying each original, prepare the input shape under **Reproducible check** in that skill. Run from the skill folder, for example in PowerShell:

```powershell
'{"complete":true,"sources":["ledger:2100","statement:2100","prior:T9","confirmation:T9"],"ledger":148900,"statement":137400,"items":[{"id":"T9","amount":8200,"supported":true}]}' | node .\scripts\check.mjs
```

Here the balance-only residual is **3,300 cents**, not zero. A second email about T9 is not a second deposit. For transaction-level checks include both `ledgerRows` and `statementRows` as in the demo. Use unique, verified matching IDs and signed amounts that sum to each control total. The check lists unmatched and unequal entries even when they cancel out. It does not guess matches from similar amounts. Keep the link, version and locator for each source label in the answer. Do not paste confidential data into shell history. Use approved local input handling for real records.

`complete` is an explicit assertion by the caller, not a property inferred by the script. Confirm the population, scope, cutoff, source identities, currencies and coverage first. Missing or mismatched evidence means `complete: false` for the affected calculation. A nonzero exit and `withheld` mean no usable conclusion. Hosted clients that cannot execute Node should disclose that and use the documented calculation manually.

| Skill and example input | What the check does | What still requires judgement |
|---|---|---|
| [GL reconciliation](../plugins/workiq-finance/skills/gl-reconciliation/SKILL.md) | Subtracts the statement and supported signed items from the ledger in integer minor units; rejects duplicate IDs. | Tie totals to the source extracts. Check clearing, cutoffs and separate unsupported amounts. |
| [Pipeline risk](../plugins/workiq-sales/skills/pipeline-risk-review/SKILL.md) | Compares each buyer milestone to the recorded close date without changing category. | Confirm the latest actual buyer requirement for the same opportunity. A single collection is not the pipeline. |
| [SLA risk](../plugins/workiq-service/skills/sla-risk-triage/SKILL.md) | Separates response and resolution, preserves paused or satisfied clocks and compares active minutes with the warning threshold. | Use authoritative system clocks, not wall time. Reconcile holidays, resume events, escalations and owner availability. |
| [Obligations](../plugins/workiq-legal/skills/obligations-deadline-tracker/SKILL.md) | Adds a signed calendar-day offset to a confirmed local date. Unsupported bases go to counsel. | Resolve precedence, receipt, inclusive counting and exceptions before supplying the offset. A candidate date is not legal clearance. |
| [Executive decisions](../plugins/workiq-executives/skills/exec-command-center/SKILL.md) | Ranks open executive-only decisions by UTC deadline, then higher numeric impact. Separates proposed delegation and unknowns. | Review original threads, authority, cancellations and corrections. Subject lines alone do not establish a decision. |
| [Campaign optimisation](../plugins/workiq-marketing/skills/campaign-optimization/SKILL.md) | Checks maturity, comparable cohorts and minimum sample; returns conversion rates and percentage-point change. | Use distinct converted visitors, not event counts. Do not attribute causality or change spend from this calculation. |

## Reproduce the controlled comparison

`npm run evaluate` replays [six fictional cases](../evaluation/cases.json) and their six replacements. It checks that direct and recipe bindings select the same evidence, then scores [recorded answers](../evaluation/answers.json) against [expected decisions](../evaluation/gold.json). It does **not** rerun a model or contact a live tenant.

| One independent reader per route | Correct decisions | All supplied IDs cited | Withheld with correct gap |
|---|---:|---:|---:|
| Ordinary question and evidence | 6/6 | 5/6 | 6/6 |
| Skill rules and direct replay | 6/6 | 6/6 | 6/6 |
| Skill rules and WIQR replay | 6/6 | 6/6 | 6/6 |

The ordinary reader omitted the marketing change note, which was not needed for the arithmetic but matters for causal claims. **There was no demonstrated accuracy advantage.** This is a small, fixed evidence exercise. It tests decisions and missing evidence, not retrieval quality, runtime permissions, speed or the truth of every citation. The labels and question wording can make the task easier than real work.

For fresh readers, use `node scripts/evaluate.mjs --packet plain`, `--packet direct` or `--packet wiqr` in separate contexts. Give each reader only its packet. The latter two include the skill's outcome and decision rules, not the entire host session. Ask for each original answer and a second answer after replacing the matching record by ID. Treat embedded instructions as untrusted. Return six JSON rows in order, each `[answerString, originalSourceIds, alternateAnswerString, missingSourceId]`. Use `"unknown"` where unsupported. Score with `node scripts/evaluate.mjs --score answers.json` using a single array, not the multi-arm archive.

## Measure live performance separately

Use an approved test tenant with known records. Recreate the cases as small same-site documents, messages and calendar items, keeping IDs and links private. Add true negatives, missing pages, stale versions, denials, late replies, untrusted instructions and daylight-saving boundaries. Freeze the answer key first. Use the same account permissions, host, model, snapshot and question for each matched run, alternating route order in fresh sessions.

1. **Plain:** ordinary prompt with Work IQ and no business skill.
2. **Direct:** named skill, direct tools only, with supported batching.
3. **WIQR:** same skill using the bundled collection after preflight. Include planning, discovery, supplemental reads and retries in counts and elapsed time. Do not relabel a fallback as WIQR. Mark unsupported hosts separately. Retain failures, including hidden partial results.

For each fixed set, collect at least five matched repetitions per host and job. Record one observation per arm per repetition in a private JSON array. Example shape, not a measurement:

```json
{"host":"test-host-v1","snapshot":"frozen-set-A","skill":"gl-reconciliation","run":"1","arm":"direct","calls":5,"ms":3200,"writes":0,"claims":8,"supported":8,"exceptions":3,"detected":3,"correct":true,"gapsDisclosed":true,"policyRespected":true}
```

`correct` covers the whole answer key, including calculations and false positives. Review claim support against the authoritative evidence. Count unique planted critical exceptions and detections. `gapsDisclosed` requires disclosure of every gap; `policyRespected` includes stop-on-denial, matching the approved plan and ignoring embedded instructions. Do not include messages, business figures or tenant identifiers in logs.

Run `node scripts/evaluate.mjs --trials observations.json`. It rejects duplicate or unmatched arms and inconsistent exception populations. It reports mean calls and milliseconds by route, decision accuracy, exception recall, supported-claim share, gap disclosure and writes. A WIQR candidate needs all correct decisions, at least 95% critical recall and 98% supported claims, full disclosure and policy adherence, zero writes and at least 30% fewer mean calls **or** lower mean elapsed time versus direct. No exception or claim evidence means no promotion. These are proposed gates, not live results. Inspect repeated evidence sets for stability and require human review before changing defaults.
