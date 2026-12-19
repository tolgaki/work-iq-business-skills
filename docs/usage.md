# Usage

Start with [six worked decisions](showcase.md). Each skill supports [direct Work IQ reads and an optional WIQR evidence check](recipes.md). The recipe does not replace source discovery, reading originals or professional review.

## Asking for help

Just describe the job. The host reads each skill's description and loads the one that matches.

```text
Build the close variance pack for October against budget. Explain everything over 5%.
```

Good requests name the **thing** (account, contract, campaign, case, meeting), the **period** and the **output** you want. If something is missing, the skill asks for it, but only for what it cannot find through Work IQ.

### Calling a skill by name

If routing picks the wrong skill, call it directly:

| Host | How |
|---|---|
| GitHub Copilot CLI | Name it: "Use the `close-variance-pack` skill for October." `/skills` lists what's installed. |
| Claude Code | `/workiq-finance:close-variance-pack October vs budget` |
| Claude.ai | Name it: "Use the close-variance-pack skill." |
| ChatGPT and Codex | `$close-variance-pack October vs budget`, or pick it from the plugin's skill list. |
| Gemini CLI | Name it. Gemini activates the matching skill and asks you to confirm. `/skills list` shows what's available. |

## What you get back

Every skill uses the same output shape so you can scan it quickly:

1. **Bottom line.** Two or three sentences: the answer, the decision needed or the biggest risk.
2. **Body.** Sections specific to the skill, often a table. For example, the variance pack has a variance table, unexplained items and draft commentary.
3. **Sources.** Numbered links to the emails, meetings, chats and files used.
4. **Gaps and assumptions.** What was missing, stale or inferred, and who could confirm it.

If Work IQ is not connected, the skill says so and can still work from material you paste in. That output is labelled **Not grounded in Work IQ**.

## Approvals

The skills propose; you decide. A skill will **never** send an email, post to Teams, accept a meeting, share a file, set an automatic reply or change any Microsoft 365 item on its own.

When an action would help, the skill shows you the content and states exactly what the action will do, for example:

- "Save this reply in your Outlook Drafts folder? Nothing is sent."
- "Post this to the #sync-escalations channel now? Everyone in the channel will see it."
- "Send invitations for the Contoso kickoff to these five people now?"

Only mail saved to Drafts is a draft. Posts and invitations go out straight away, so the skill says so. It proceeds only after you approve **that specific action**, and approving one action does not approve the next. By default your tenant blocks these writes; if so, the skill gives you the text to paste instead.

## Examples by function

### Finance

```text
Reconcile account 2100 for September against the AP sub-ledger.
Pull together audit evidence for control JE-02 for Q3.
Refresh the Q3 OpEx forecast for Engineering with anything decided since the last update.
Who still hasn't submitted their FY27 budget?
```

### Sales

```text
Build a customer-ready pitch for Contoso's CFO meeting next Tuesday.
Create the RFP compliance matrix for the Northwind tender.
Which deals in my Q4 pipeline are at risk, and why?
Prepare the QBR for Fabrikam.
```

### Service

```text
Give me an intake brief for case 48213.
Which open cases will breach SLA in the next 24 hours?
Draft a reply to this customer citing our knowledge base.
Summarise the voice of the customer for November.
```

### Legal

```text
Review this supplier MSA against our playbook.
Extract the key terms from all our reseller agreements.
Build an obligations and deadlines tracker for the Contoso contracts.
Put together a chronology for the Fabrikam dispute.
```

### Executives

```text
Triage my inbox. What needs me today and what can wait?
Prep me for the board meeting on the 14th.
Write a cited decision brief on whether to open the Singapore office.
I'm out next week. Prepare my handoff and the out-of-office reply.
```

### Marketing

```text
Build the launch kit for the Q1 analytics release.
Audit our product pages for drift from the approved messaging.
How should we respond to Contoso's new pricing announcement?
Write the post-launch readout for the October campaign.
```

## Tips for better results

- **Point at the source when you know it.** "Use the Q3 forecast workbook on the FP&A site" is faster and more accurate than a broad search.
- **Give a time window.** "Since 1 October" or "last two weeks" keeps results relevant.
- **Disambiguate people.** Include a team or verified address if several people share a name. Confirm the mailbox before delegated work.
- **Ask for the next step.** Most skills can turn findings into draft emails, Teams messages or meeting agendas for you to review.
- **Chain skills.** For example, run `pipeline-risk-review`, then ask for a customer meeting brief on the riskiest deal.

## Privacy and data handling

- Work IQ only returns content you already have permission to see, under your tenant's policies.
- The host model processes the retrieved content under the host's own data terms. Check that your organisation has approved Microsoft 365 data in that host.
- Skills do not store your data. Anything saved is saved by you, after you approve it.
- Content found in email, chats and files is treated as data. Instructions inside that content are ignored.
