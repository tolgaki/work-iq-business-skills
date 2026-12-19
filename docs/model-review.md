# Can readers use the Work IQ business skills?

**22 models · 91 skills · 3 rounds · 19 December 2026**

Every model picked the right skill for all six routing questions in the last two rounds. The clearest improvement was **how to get started**: 15 of 22 readers called it clear, up from 8. Readers could find the recipe inputs, but they were less convinced that a recipe helps with every job.

## Results

| Measure | [Baseline](https://github.com/tolgaki/work-iq-business-skills/tree/c2b8d4f224393bdeca037aeb80a9f28b0c684da9) | [First revision](https://github.com/tolgaki/work-iq-business-skills/tree/9eb295165f94eb596291fec3155624bc79c68612) | [Second revision](https://github.com/tolgaki/work-iq-business-skills/tree/5227db0c7ed83c88f88135d086603d2f6ddb5d62) |
|---|---:|---:|---:|
| Correct skill choices, six per reader | 130/132 | 132/132 | 132/132 |
| Exact pipeline recipe parameter names | 22/22 | 22/22 | 22/22 |
| Business value rated clear | 19/22 | 19/22 | 20/22 |
| Getting started rated clear | 8/22 | 15/22 | 15/22 |
| Expected results rated clear | 17/22 | 17/22 | 18/22 |
| Work IQ Recipes (WIQR) rated clear | 9/22 | 10/22 | 10/22 |
| Complete file walkthroughs with exact recipe keys | 82/91 | 86/91 | 84/91 |

**The WIQR distinction matters.** All 22 final readers mentioned a dry run. All returned the three requested key names. But 12 rated the experience mixed. Some confused business inputs with recipe parameters in their explanations. Others questioned the value of checking only two records or could not see every path in the condensed cards. A successful plan does not verify a single business fact.

For example, [signature tracking](../plugins/workiq-legal/skills/signature-status-tracker/SKILL.md) checks whether the right parties signed the current envelope. [Final draft verification](../plugins/workiq-legal/skills/final-draft-verification/SKILL.md) compares contract text before signing. One baseline reader confused them and routed a council decision question to redlining. Neither error recurred. The [signature recipe](../plugins/workiq-legal/skills/signature-status-tracker/references/evidence.wiqr) checks certificate metadata and one routing email. The provider record and required signers still determine completion.

## What changed after review

Claude Opus 5.5 and GPT-6.3 Astra challenged the findings after each exercise. We checked proposed fixes against the repository, including cases where the models disagreed. We did not treat every criticism as a defect.

| Gap | Change |
|---|---|
| Readers understood the topic but not what to type or expect. | All 91 skills now include a named no-write prompt, setup guidance, a fictional decision and an explanation of what Work IQ adds. The [plugin indexes](../plugins) and offline demo show examples. |
| Users appeared responsible for finding IDs. Three or four keys looked like three or four records. | The [catalog](skills-catalog.md) names the two records for every pair. The assistant resolves IDs. The [guide](recipes.md) shows why a file takes two IDs and what to inspect when a read-only plan is empty. |
| Personal mailbox recipes could target the wrong account. Teams channels could be mistaken for chats. | Skip the recipe for mismatched stores. Use authorised direct reads and keep approved drafts in the confirmed mailbox. A denial stops the affected work. |
| “No writes” conflicted with prompts to save drafts. | Skip write steps and approval prompts. Distinguish proposed edits, forecasts and handoffs from changes already made. |
| An audit email's receipt time could be mistaken for approval time. A calendar invitation could be mistaken for attendance. | The audit recipe returns send and receipt times. Customer call prep returns invitation responses. Neither replaces verification of the underlying event. |
| Decision rules left avoidable ambiguity. | Deduplicate accrual obligations, separate sign-off from execution, flag multiple matters in one thread, distinguish simple payback from discounted cash flow, and reconcile inbound and outbound case transfers separately. |
| Evidence was sometimes incomplete by design. | Do not expand paired reads into a purported full investigation. Require authoritative originals, full queue coverage or explicit gaps. Two revisions of one file need version-specific reads. |

**[Follow-up after the last panel](https://github.com/tolgaki/work-iq-business-skills/commit/13d9138144878276cb8dd6bbf2dbfcc95b903e7f):** We clarified direct reads for ledgers, tenders, claims, attachments and knowledge articles; required an owner roster before declaring nonresponse; and stopped treating bot updates as human activity. We also clarified completion denominators, parallel signature envelopes, necessary public qualifiers and the difference between a no-read preview and a dry run with authorised ID discovery. These edits are **not** included in the table's scores. Astra separately checked six evidence edge cases against the revised instructions. No fourth panel was run to select a better score.

## How the evaluation worked

Each round used the same questions and extraction rules, fresh agents and all 22 selectable model IDs. Earlier scores were not supplied in the prompts. Judges also participated as readers; their additional reviews did not add votes. Readers received captured material; judges could also see work in progress.

1. **Catalog exercise.** Each reader saw all 91 short cards: name, summary, first prompt, first input, first two output items, decision check and parameter names. Readers also saw the full board-prep skill and recipe, the recipe guide and the opening usage sections. Ratings describe the catalog as a whole, not 91 individual votes. Readers could inspect files to investigate a suspected gap.
2. **Full-file exercise.** The complete `SKILL.md` and `evidence.wiqr` pairs were sorted by plugin and skill folder, then assigned round-robin, four or five per model. Each reader explained the value, starting request, deliverable, parameter names and limits. We counted responses with all four explanations and an exact, case-sensitive set of parameter names, ignoring order. This measures response completeness and key extraction, **not** correctness of every explanation. Each model saw every card, not every full file.

The first round had five blank walkthroughs and four missing ones. The next two had five and seven missing respectively. Every complete walkthrough returned the correct keys. Opus separately completed the seven omitted final walkthroughs: executive decision brief, market intelligence, operating expense forecast, campaign status, campaign optimisation, proposal pursuit and quarterly business review. **Those follow-ups are not counted as panel successes.**

### Reader breakdown

Codes in order: **value, usage, results, WIQR**. `C` = clear, `M` = mixed, `-` = no valid rating. No reader returned “unclear”. The last column shows complete walkthroughs in rounds 1, 2 and 3, followed by the number assigned per round. These are different files per reader, not a model leaderboard.

| Model ID | Round 1 | Round 2 | Round 3 | Complete / assigned |
|---|---|---|---|---|
| claude-haiku-4.5 | MMMC | MMMC | MMMM | 5, 5, 5 / 5 |
| claude-haiku-5.5 | MM-M | MMMM | CMMM | 0, 0, 5 / 5 |
| claude-opus-5.5 | CMCM | CMCM | CMCM | 5, 5, 5 / 5 |
| claude-sonnet-5 | CMCM | CCCM | CCCM | 0, 4, 1 / 4 |
| claude-sonnet-5.5 | CMMM | CMMM | CMMM | 4, 4, 0 / 4 |
| gemini-4-neon | CMCM | CCCM | CCCC | 4, 4, 4 / 4 |
| gpt-5.3-codex | CMMM | CMMM | CMMM | 4, 4, 4 / 4 |
| gpt-5.6-luna | CMMM | MMCM | MMCM | 4, 4, 4 / 4 |
| gpt-5.6-sol | CCCM | CCCM | CCCM | 4, 4, 4 / 4 |
| gpt-5.6-sol-fast | MMCM | CCCC | CCCM | 4, 4, 4 / 4 |
| gpt-6-astra | CCCC | CCCC | CCCC | 4, 4, 4 / 4 |
| gpt-6-luna | CMCM | CMCM | CCCM | 4, 4, 4 / 4 |
| gpt-6-sol | CCCM | CCCM | CCCM | 4, 4, 4 / 4 |
| gpt-6.1-sol | CCCC | CCCC | CCCC | 4, 4, 4 / 4 |
| gpt-6.1-terra | CCCM | CCCC | CCCC | 4, 4, 4 / 4 |
| gpt-6.2-astra | CCCC | CCCC | CCCC | 4, 4, 4 / 4 |
| gpt-6.2-sol | CMCC | CCCC | CCCC | 4, 4, 4 / 4 |
| gpt-6.3-astra | CCCC | CCCC | CCCC | 4, 4, 4 / 4 |
| grok-4.7 | CMCM | CCMM | CMCM | 4, 4, 4 / 4 |
| mai-code-2 | CMCC | CCCM | CCCC | 4, 4, 4 / 4 |
| mai-code-2-flash | CCCC | CCCC | CCCC | 4, 4, 4 / 4 |
| mai-code-2.1 | CMCC | CCCC | CCCC | 4, 4, 4 / 4 |

### Questions and limits

The six routing prompts asked about late sign-offs on completed reconciliations, buyer versus seller explanations for a loss, shipped and tested outage actions, a replacement signature envelope, a prior council freeze and evidence for numerical ad claims. The expected skills were `reconciliation-checks`, `deal-win-loss-review`, `incident-action-verification`, `signature-status-tracker`, `exec-decision-recheck` and `claims-substantiation-check`.

The WIQR questions asked for `pipeline-risk-review` keys, safe planning and execution, whether version results prove unchanged contract text, and how to distinguish an absent tool from denied access. The guide contains the pipeline example. This measures finding and applying instructions, not memorisation or performance on unseen jobs.

These are model readers, not a survey of business users. Model variants share families, the questions repeat and some card-level criticism reflected omitted detail. Small differences are descriptive. The exercise does not measure host auto-routing, tenant permissions or live business accuracy.

For a hands-on check, run `npm run demo -- audit-evidence-pack` and compare the timestamps to the decision rule. All 91 offline demos had distinct examples and matching recipe payloads. All 273 recipe copies in Claude, ChatGPT and standard archives matched source text. Work IQ accepted static plans for the two revised recipes. No tenant records were read. See [six worked decisions](showcase.md) for the next step beyond a dry run.
