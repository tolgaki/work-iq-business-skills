// Finance vertical. Source scenarios: the "10 scenarios across 6 functions" slide, Finance column.
// Skills with `scenario` map to a slide bullet. Skills without it are additions.

export default {
  id: "finance",
  order: 1,
  vertical: "Finance",
  plugin: "workiq-finance",
  displayName: "Work IQ Finance",
  tagline: "Close, reconcile, forecast and audit with the context buried in mail, meetings and files.",
  description:
    "Finance skills for controllers, FP&A, accounts payable and receivable, and audit teams. Builds close variance packs, reconciliation and audit evidence, forecasts and supplier reviews, grounded in Microsoft 365 email, meetings, Teams and files through Work IQ.",
  persona: "Controllers, FP&A analysts, AP/AR and revenue teams, internal audit and procurement finance.",
  keywords: ["finance", "close", "reconciliation", "audit", "fp-and-a", "procurement"],
  defaultPrompts: [
    "Build the close variance pack for October and explain every variance over 5%.",
    "Assemble audit evidence for control RC-04 from the last quarter.",
    "Consolidate the FY27 budget submissions from all cost-centre owners.",
  ],
  skills: [
    {
      name: "close-variance-pack",
      scenario: "Close variance packs",
      title: "Close variance pack",
      summary: "Explains period-over-period and budget-versus-actual variances with the business reasons found in mail, meetings and files.",
      description:
        "Builds a month-end or quarter-end close variance pack. Pairs the variances from a trial balance or P&L extract with the business explanations found in Microsoft 365 through Work IQ: emails, Teams threads, meeting notes and owner commentary. Use when a controller or FP&A analyst asks to explain variances, prepare flux analysis, write close commentary or chase variance owners.",
      inputs: [
        "Period and comparison basis (prior month, prior year, budget or forecast).",
        "The variance data: a trial balance, P&L extract or file link. Work IQ can find the latest close workbook if the user names it.",
        "Materiality threshold (default: 5% and a currency amount the user sets).",
        "Entity, cost centre or account scope.",
      ],
      workiqValue:
        "Variance numbers live in the ERP; the reasons live in people's inboxes. Work IQ finds the deal slip, the delayed invoice or the re-org email that explains each movement, so commentary is evidenced instead of guessed.",
      workiq: [
        { tool: "retrieve", use: "Find the close workbook, prior commentary and the budget file.", example: "October close flux workbook and September variance commentary" },
        { tool: "ask", use: "Find explanations for each material variance from owners' mail, chats and meeting recaps.", example: "Why did marketing spend in EMEA rise in October? Cite emails or meetings." },
        { tool: "fetch_blob", use: "Read the variance workbook or a cited attachment.", example: "Open the linked flux workbook" },
        { tool: "fetch", use: "Read the full thread behind an explanation before quoting it.", example: "/me/messages/{id}" },
      ],
      steps: [
        "Load the variance data and apply the threshold. List the material lines with amount and percentage.",
        "For each material line, ask Work IQ for explanations from the account or cost-centre owner, related deals, invoices, accruals and meetings in the period.",
        "Classify each explanation: timing, volume, price or rate, one-off, reclassification, error or unexplained.",
        "Flag lines with no cited explanation as **Unexplained** and name the likely owner from Work IQ people context.",
        "Draft close commentary in the house style found in last period's pack.",
        "Offer draft follow-up messages to owners of unexplained lines. Do not send them.",
      ],
      output: [
        "Summary: total variance, number of material lines, number unexplained.",
        "Variance table: line, actual, comparison, variance, %, category, explanation, source.",
        "Unexplained items with owner and suggested question.",
        "Draft commentary for the close pack.",
        "Draft owner follow-ups (unsent).",
      ],
      guardrails: [
        "Never invent a number. Figures come from the user's data or a cited file; say which.",
        "An explanation from an email is evidence, not proof. Mark explanations that still need a journal or ledger check.",
      ],
      examples: [
        "Build the October variance pack against budget and explain everything over 5%.",
        "Why is travel expense up 30% quarter on quarter? Find the reasons.",
        "Draft the close commentary for the EMEA entity.",
      ],
      related: ["gl-reconciliation", "close-status-tracker"],
    },
    {
      name: "gl-reconciliation",
      scenario: "GL reconciliation",
      title: "General ledger reconciliation",
      summary: "Reconciles GL balances to sub-ledgers or statements and documents each reconciling item with its source.",
      description:
        "Prepares a general ledger account reconciliation: compares the GL balance with a sub-ledger, bank or third-party statement, lists reconciling items and documents each one with evidence found in Microsoft 365 through Work IQ. Use when asked to reconcile a GL account, explain an unreconciled difference, prepare a balance sheet reconciliation or review an existing one.",
      inputs: [
        "Account number and name, entity and period end.",
        "GL balance and the comparison balance (sub-ledger, bank, intercompany or vendor statement), or links to both files.",
        "Prior-period reconciliation, if one exists.",
      ],
      workiqValue:
        "Most reconciling items are explained somewhere in Microsoft 365: an AP email about a disputed invoice, a treasury chat about a wire in transit, a prior-month reconciliation on SharePoint. Work IQ attaches that evidence to each item.",
      workiq: [
        { tool: "retrieve", use: "Find the prior reconciliation, statements and supporting schedules.", example: "September reconciliation for account 2100 accrued liabilities" },
        { tool: "ask", use: "Explain specific reconciling items from mail and chats.", example: "Any emails about the 48,200 wire to Contoso not cleared at month end?" },
        { tool: "fetch_blob", use: "Read statements or schedules the user links.", example: "Bank statement PDF on the Treasury site" },
      ],
      steps: [
        "Compute the difference between the GL and comparison balances.",
        "Roll forward open items from the prior reconciliation and check whether each has cleared.",
        "Identify new reconciling items from the detail provided. Classify them as timing, error, unrecorded or under investigation.",
        "For each item, ask Work IQ for supporting evidence and the responsible person.",
        "Propose adjusting entries for errors and unrecorded items, clearly marked as proposals for the preparer.",
        "Show the unexplained remainder. A reconciliation with an unexplained amount is not complete; say so.",
      ],
      output: [
        "Reconciliation summary: GL balance, comparison balance, reconciling items, unexplained difference.",
        "Reconciling items table: description, amount, type, age, owner, evidence.",
        "Proposed adjusting entries (for review).",
        "Aged open items and escalation suggestions.",
      ],
      guardrails: [
        "Do not post or suggest posting entries to a ledger. Proposals are for the preparer and reviewer.",
        "Keep preparer and reviewer roles separate. This skill prepares; a human reviews.",
      ],
      examples: [
        "Reconcile account 2100 for September against the AP sub-ledger.",
        "Why is the bank rec off by 12,400? Find what explains it.",
        "Review this reconciliation and tell me what evidence is missing.",
      ],
      related: ["reconciliation-checks", "audit-evidence-pack"],
    },
    {
      name: "reconciliation-checks",
      scenario: "Reconciliation checks",
      title: "Reconciliation quality checks",
      summary: "Reviews a batch of completed reconciliations for staleness, missing evidence, aged items and sign-off gaps.",
      description:
        "Reviews a set of balance sheet or intercompany reconciliations for quality: stale items, missing support, unsigned reviews, threshold breaches and recurring issues. Uses Work IQ to find the reconciliation files, sign-off emails and open questions. Use when a controller asks for a reconciliation review, a pre-close check, a reconciliation health dashboard or a list of reconciliations at risk.",
      inputs: [
        "The reconciliation set: a SharePoint folder, tracker workbook or list of accounts.",
        "Period and review policy (ageing limits, materiality, sign-off rules). Default: items over 60 days and unsigned reconciliations.",
      ],
      workiq: [
        { tool: "retrieve", use: "Locate reconciliation files and the tracker for the period.", example: "Balance sheet reconciliations folder for FY26 P10" },
        { tool: "fetch_blob", use: "Read each reconciliation's summary tab.", example: "Open reconciliation workbook for account 1200" },
        { tool: "ask", use: "Find sign-off emails, reviewer questions and unresolved threads.", example: "Has anyone signed off the intercompany reconciliations for October?" },
      ],
      steps: [
        "Build the list of reconciliations in scope and their status from the tracker.",
        "For each one, check: balance agrees, unexplained difference is zero, items are within ageing limits, evidence is attached, preparer and reviewer signed.",
        "Use Work IQ to find sign-offs or open reviewer questions that are not recorded in the file.",
        "Score each reconciliation Green, Amber or Red and give the reason.",
        "Group recurring issues by owner and account type.",
      ],
      output: [
        "Health summary: counts by Green, Amber and Red.",
        "Exceptions table: account, issue, amount, age, owner, evidence.",
        "Recurring issues and suggested process fixes.",
        "Draft reminders to owners (unsent).",
      ],
      examples: [
        "Check all October balance sheet reconciliations and flag the risky ones.",
        "Which reconciliations have items older than 90 days?",
        "Are any reconciliations missing reviewer sign-off?",
      ],
      related: ["gl-reconciliation", "close-status-tracker"],
    },
    {
      name: "audit-evidence-pack",
      scenario: "Audit evidence packs",
      title: "Audit evidence pack",
      summary: "Assembles evidence for an audit request or control test, with an index that maps each request to its source.",
      description:
        "Assembles an evidence pack for an internal or external audit request, SOX control test or PBC list. Uses Work IQ to find approvals, sign-offs, policies, meeting minutes and supporting files in Microsoft 365, then indexes each item against the request. Use when asked to gather audit evidence, respond to a PBC request, prepare for a control walkthrough or check whether evidence exists for a control.",
      inputs: [
        "The request: PBC list, control ID and description, or auditor email.",
        "Test period and sample selections, if any.",
        "Where evidence should be collected (a SharePoint folder the user owns).",
      ],
      workiqValue:
        "Evidence of a control operating is often an approval email, a Teams sign-off or meeting minutes. Work IQ finds those across the period, with dates and approvers, so the pack shows who did what and when.",
      workiq: [
        { tool: "ask", use: "Find approvals, sign-offs and review evidence for the control in the test period.", example: "Show approvals of journal entries over 250k between July and September" },
        { tool: "retrieve", use: "Find policies, procedures, minutes and prior-year evidence.", example: "Journal entry approval policy and FY25 SOX evidence for JE-02" },
        { tool: "fetch", use: "Capture message metadata (sender, date, recipients) for each approval.", example: "/me/messages/{id}" },
        { tool: "create_entity", use: "Optionally create an index file or folder in the user's OneDrive, only after approval.", example: "Create 'JE-02 evidence index.docx'", approval: true },
      ],
      steps: [
        "Restate each request item and the attribute the auditor will test (existence, approval, timeliness, completeness).",
        "Search Work IQ for evidence for each item in the test period. Prefer original artefacts over summaries.",
        "Record for every item: what it proves, who, when, and the link.",
        "Mark items with no evidence or weak evidence, and suggest who could supply it.",
        "Offer to create the index document in the user's own folder. Create it only after approval.",
      ],
      output: [
        "Coverage summary: requests fully, partly and not evidenced.",
        "Evidence index: request, evidence, attribute proved, date, owner, link.",
        "Gaps with owner and suggested remedy.",
        "Reviewer notes on weak evidence.",
      ],
      guardrails: [
        "Never alter, re-date or recreate evidence. Collect and index originals only.",
        "Do not share evidence with auditors directly. The user decides what leaves the organisation.",
      ],
      examples: [
        "Pull together evidence for control JE-02 for Q3.",
        "Respond to this PBC list from the auditors.",
        "Do we have evidence that the vendor master change review happened monthly?",
      ],
      related: ["gl-reconciliation", "reconciliation-checks"],
    },
    {
      name: "supplier-evaluation",
      scenario: "Supplier evaluation",
      title: "Supplier evaluation",
      summary: "Scores suppliers on cost, performance, risk and relationship, using contracts, invoices, issues and stakeholder feedback.",
      description:
        "Evaluates one supplier or compares several for renewal, consolidation or sourcing decisions. Uses Work IQ to collect contracts, invoices, performance complaints, escalations and stakeholder feedback from Microsoft 365, then scores cost, delivery, quality, risk and relationship. Use when asked to assess a vendor, prepare for a supplier review, compare bids or decide whether to renew.",
      inputs: [
        "Supplier names and the decision (renewal, consolidation, new sourcing, quarterly review).",
        "Scoring weights. Default: cost 30%, delivery 20%, quality 20%, risk 15%, relationship 15%.",
        "Any spend data or bid files the user has.",
      ],
      workiq: [
        { tool: "retrieve", use: "Find contracts, SOWs, bids, scorecards and prior reviews.", example: "Fabrikam master services agreement and last supplier scorecard" },
        { tool: "ask", use: "Summarise issues, escalations, praise and late deliveries in mail and Teams.", example: "What problems have we had with Fabrikam deliveries this year?" },
        { tool: "ask", use: "Identify internal stakeholders and their sentiment.", example: "Who works most with Fabrikam and what do they say about them?" },
      ],
      steps: [
        "Confirm suppliers, decision and weights.",
        "Gather contract terms (price, term, renewal date, termination, SLAs) from the contract files.",
        "Gather performance evidence: escalations, delays, quality issues, credits, praise.",
        "Gather risk signals mentioned internally: financial health concerns, security reviews, single-source dependence.",
        "Score each dimension 1-5 with cited evidence, then compute the weighted score.",
        "Recommend renew, renegotiate, replace or monitor, with negotiation points.",
      ],
      output: [
        "Recommendation and key reason.",
        "Scorecard: dimension, score, weight, evidence.",
        "Contract facts: term, renewal date, notice period, price mechanics.",
        "Negotiation levers and stakeholder views.",
      ],
      guardrails: ["Base risk statements on cited internal evidence. Do not speculate about a supplier's finances."],
      examples: [
        "Evaluate Fabrikam ahead of the contract renewal in March.",
        "Compare the three logistics bids we received.",
        "Which of our top ten suppliers have had the most escalations this year?",
      ],
      related: ["quote-to-cash", "expense-reconciliation"],
    },
    {
      name: "opex-forecasting",
      scenario: "OpEx forecasting",
      title: "OpEx forecast update",
      summary: "Updates the operating expense forecast with the hiring, project and vendor changes people have discussed but not yet entered.",
      description:
        "Builds or refreshes an operating expense forecast. Starts from actuals and the last forecast, then uses Work IQ to find drivers discussed in Microsoft 365, such as hiring plans, project starts and delays, vendor renewals, price increases and travel plans. Use when FP&A asks to update the OpEx forecast, run a reforecast, explain forecast changes or test a scenario.",
      inputs: [
        "Scope: department, cost centre or entity, and the forecast horizon.",
        "Last forecast and year-to-date actuals (file links or pasted tables).",
        "Scenario assumptions to test, if any.",
      ],
      workiqValue:
        "Forecasts go stale because driver changes are decided in meetings and email before they reach a system. Work IQ surfaces those decisions with dates and owners so the forecast reflects what was actually agreed.",
      workiq: [
        { tool: "retrieve", use: "Find the latest forecast file, headcount plan and budget.", example: "FY27 Q2 OpEx forecast workbook for Engineering" },
        { tool: "ask", use: "Find driver changes: hires, backfills, project changes, renewals, price rises.", example: "Hiring or contractor changes discussed for Engineering since 1 October" },
        { tool: "ask", use: "Check meeting recaps for spend decisions.", example: "Decisions about vendor spend in the last two budget reviews" },
      ],
      steps: [
        "Load actuals and the last forecast by line.",
        "Ask Work IQ for each driver category and list the cited changes with timing and amount where stated.",
        "Translate each change into a forecast adjustment. Show the formula and the assumption.",
        "Produce the updated forecast and a bridge from the prior forecast.",
        "Run requested scenarios and show their impact separately.",
        "List drivers mentioned without an amount for the user to size.",
      ],
      output: [
        "Forecast change summary and the bridge from the prior forecast.",
        "Driver table: change, source, timing, amount, confidence.",
        "Updated forecast by line and month.",
        "Scenarios and open questions for budget owners.",
      ],
      guardrails: ["Separate decided changes from proposals and rumours. Only decided changes enter the base case."],
      examples: [
        "Refresh the Q3 OpEx forecast for Engineering with anything decided since the last update.",
        "What changed in our hiring plans that the forecast doesn't reflect yet?",
        "Model a 10% travel cut from January.",
      ],
      related: ["budget-consolidation", "close-variance-pack"],
    },
    {
      name: "quote-to-cash",
      scenario: "Quote-to-cash",
      title: "Quote-to-cash exception review",
      summary: "Traces a deal from quote to cash and finds where billing, collection or revenue recognition is stuck.",
      description:
        "Traces quote-to-cash for an account, deal or invoice: quote, approval, contract, order, invoice, collection and revenue recognition. Uses Work IQ to find discounts, non-standard terms, billing disputes and collection threads in Microsoft 365. Use when asked why an invoice is unpaid, why billing is delayed, whether a deal has non-standard terms, or to review quote-to-cash exceptions for a period.",
      inputs: [
        "Account, deal, invoice or a list of overdue receivables.",
        "Period and the stage the user cares about (billing, collection, revenue).",
      ],
      workiq: [
        { tool: "ask", use: "Find approvals, discounts and non-standard terms for the deal.", example: "What discount and payment terms were approved for the Contoso renewal?" },
        { tool: "retrieve", use: "Find the signed order form, contract and invoices.", example: "Contoso order form FY27 and invoice INV-20931" },
        { tool: "ask", use: "Find customer disputes, remittance emails and collector notes.", example: "Any emails from Contoso about invoice INV-20931?" },
        { tool: "discover", use: "Check whether CRM or billing data is available through Copilot connectors.", example: "Connected sources for opportunities or invoices" },
      ],
      steps: [
        "Build the timeline for the deal or invoice from quote to cash.",
        "Mark each stage done, delayed or blocked, with evidence.",
        "Identify exceptions: unapproved discounts, terms that differ from the order form, missing PO, disputed lines, revenue recognition triggers not met.",
        "Name the owner of each blocker and the next action.",
        "Draft the customer or internal follow-up for the user to review.",
      ],
      output: [
        "Status line: where cash is stuck and why.",
        "Stage timeline with evidence.",
        "Exceptions: type, amount, owner, next action.",
        "Draft follow-ups (unsent).",
      ],
      guardrails: ["Flag revenue recognition questions for the revenue accountant. Do not conclude on accounting treatment."],
      examples: [
        "Why hasn't Contoso paid invoice INV-20931?",
        "Review this month's quote-to-cash exceptions over 50k.",
        "Did the Northwind deal close with non-standard payment terms?",
      ],
      related: ["supplier-evaluation", "close-variance-pack"],
    },
    {
      name: "budget-consolidation",
      scenario: "Budget consolidation",
      title: "Budget consolidation",
      summary: "Collects budget submissions, chases missing ones, and consolidates them with the assumptions each owner stated.",
      description:
        "Consolidates annual or quarterly budget submissions from many owners. Uses Work IQ to find each submission and its assumptions in mail, Teams and SharePoint, tracks who has not submitted, checks submissions against guidance and builds the consolidated view. Use when FP&A asks to consolidate budgets, track submission status, compare submissions to targets or summarise budget assumptions.",
      inputs: [
        "Budget cycle and the list of owners or cost centres.",
        "Planning guidance: targets, templates, deadline.",
        "Where submissions are expected (SharePoint folder, email, Teams channel).",
      ],
      workiq: [
        { tool: "retrieve", use: "Find the guidance and each submitted template.", example: "FY27 budget submissions folder and planning guidance memo" },
        { tool: "ask", use: "Find submissions or assumptions sent by email or Teams instead of the template.", example: "Budget submissions or assumptions sent by cost centre owners this month" },
        { tool: "fetch_blob", use: "Read each submission file.", example: "Open Sales FY27 budget template" },
      ],
      steps: [
        "Build the submission tracker: owner, expected, received, date, version.",
        "Read each submission and normalise it to the consolidation template.",
        "Check against guidance: totals versus target, missing lines, growth rates outside the allowed range, template changes.",
        "Capture each owner's stated assumptions with a citation.",
        "Consolidate and show the gap to target with the main contributors.",
        "Draft reminders for missing or non-compliant submissions (unsent).",
      ],
      output: [
        "Status: submissions received, missing and non-compliant; total versus target.",
        "Consolidated budget by owner and category.",
        "Assumptions register with sources.",
        "Exceptions and draft reminders.",
      ],
      examples: [
        "Consolidate the FY27 budget submissions and show the gap to target.",
        "Who still hasn't submitted their budget?",
        "Which teams assumed more than 8% headcount growth?",
      ],
      related: ["opex-forecasting"],
    },
    {
      name: "expense-reconciliation",
      scenario: "Expense reconciliation",
      title: "Expense reconciliation",
      summary: "Matches card and expense transactions to receipts, approvals and policy, and drafts the queries for exceptions.",
      description:
        "Reconciles employee expenses or corporate card transactions to receipts, approvals and travel policy. Uses Work IQ to find receipts, booking confirmations, manager approvals and justification emails in Microsoft 365. Use when asked to reconcile expense reports, review card transactions, find missing receipts or check policy exceptions.",
      inputs: [
        "Transactions to reconcile (card statement, expense report export or list).",
        "Expense policy (Work IQ can find it).",
        "Whose expenses: the user's own, or a team they are authorised to review.",
      ],
      workiq: [
        { tool: "ask", use: "Find receipts and booking confirmations in mail for each transaction.", example: "Receipts or confirmations for hotel charges in Seattle 4-7 November" },
        { tool: "retrieve", use: "Find the expense and travel policy.", example: "Corporate travel and expense policy" },
        { tool: "ask", use: "Find pre-approvals and business justification.", example: "Approval for the client dinner on 12 November" },
      ],
      steps: [
        "List the transactions and match each one to a receipt, approval and calendar event by date, merchant and amount.",
        "Check each against policy: limits, class of travel, attendee lists, alcohol, missing itemisation.",
        "Classify: matched, missing receipt, policy exception, possible duplicate, personal.",
        "Draft a query to the employee for each exception (unsent).",
      ],
      output: [
        "Summary: matched, exceptions and amount at risk.",
        "Reconciliation table: transaction, match, receipt, approval, policy result.",
        "Exceptions with draft queries.",
      ],
      guardrails: [
        "Only review expenses the user is entitled to see. Do not search other employees' mailboxes; Work IQ only returns what the user can access.",
        "Do not label anything fraud. Report facts and let the reviewer decide.",
      ],
      examples: [
        "Reconcile my November card statement and find the missing receipts.",
        "Check the team's October expenses against the travel policy.",
        "Which of these transactions have no approval?",
      ],
      related: ["supplier-evaluation"],
    },
    {
      name: "market-intelligence-monitoring",
      scenario: "Market intelligence monitoring",
      title: "Market intelligence monitoring",
      summary: "Summarises market, rate, competitor and customer signals relevant to the finance plan, from internal discussion and shared research.",
      description:
        "Produces a finance-focused market intelligence digest: interest and FX rates, commodity prices, competitor results, customer and supplier health signals and regulatory changes, as discussed internally and in research shared in Microsoft 365. Uses Work IQ for internal context and, when the host has web access, public sources. Use when asked for a market update, the impact of macro changes on the plan, a competitor earnings summary or risks to the forecast.",
      inputs: [
        "Topics to monitor (rates, FX pairs, commodities, competitors, key customers, regulation).",
        "Time window. Default: last 7 days.",
        "Plan or forecast assumptions to test against.",
      ],
      workiq: [
        { tool: "ask", use: "Summarise internal discussion of market events and their expected impact.", example: "What have finance and sales leaders said about the euro weakening this month?" },
        { tool: "retrieve", use: "Find research notes, analyst reports and newsletters shared internally.", example: "Competitor earnings analysis shared in the last two weeks" },
        { tool: "ask", use: "Find customer or supplier health signals raised by account teams.", example: "Customers flagged as at risk of late payment this quarter" },
      ],
      steps: [
        "Confirm the watch list and window.",
        "Collect internal signals with Work IQ and public signals from the host's web tool, if available. Label which is which.",
        "For each signal, state the plan assumption it affects and the direction and rough size of the impact.",
        "Rank by impact and urgency.",
        "Suggest forecast sensitivities or actions to discuss.",
      ],
      output: [
        "Top three signals and why they matter to the plan.",
        "Signal table: signal, source (internal or public), assumption affected, impact, confidence.",
        "Suggested sensitivities and owners.",
      ],
      guardrails: [
        "Keep internal and public sources visibly separate.",
        "Do not paste internal information into public web searches.",
        "Do not provide investment advice.",
      ],
      examples: [
        "What happened in the market this week that affects our FY27 plan?",
        "Summarise what competitors reported this quarter and what our team made of it.",
        "Which customers are showing payment-risk signals?",
      ],
      related: ["opex-forecasting"],
    },
    {
      name: "close-status-tracker",
      title: "Close status tracker",
      summary: "Shows where the month-end close stands: tasks done, late or blocked, with owners and the blocking threads.",
      description:
        "Reports the status of the month-end or quarter-end close: tasks completed, late and blocked, the critical path to sign-off, and the email or Teams threads where blockers are being discussed. Uses Work IQ to read the close checklist and team conversations. Use when a controller asks where the close stands, what is blocking it, who is late, or for a daily close stand-up summary.",
      inputs: [
        "Close period and the close checklist or calendar (file or list).",
        "Today's close day (for example, Day 3).",
      ],
      workiq: [
        { tool: "retrieve", use: "Find the close checklist or task tracker.", example: "October close checklist" },
        { tool: "ask", use: "Find blockers and delays raised in mail and the close Teams channel.", example: "What's blocking the October close? Check the close channel and emails since Day 1." },
        { tool: "call_function", use: "Check owners' calendars for availability if a task needs a handoff.", example: "Free/busy for the AP lead tomorrow" },
      ],
      steps: [
        "Read the checklist: task, owner, due day, status.",
        "Overlay Work IQ evidence: completion emails, blockers raised, questions waiting for answers.",
        "Mark each task done, on track, late or blocked. Identify the critical path to sign-off.",
        "Draft the stand-up summary and nudges for late owners (unsent).",
      ],
      output: [
        "Close status: day, percentage complete, forecast sign-off day.",
        "Blocked and late tasks with owner, reason and source.",
        "Critical path.",
        "Draft stand-up note and nudges.",
      ],
      examples: [
        "Where are we on the October close?",
        "What's blocking sign-off today?",
        "Draft today's close stand-up summary.",
      ],
      related: ["close-variance-pack", "reconciliation-checks"],
    },
    {
      name: "invoice-dispute-resolution",
      title: "Invoice dispute resolution",
      summary: "Assembles the facts of a customer or supplier invoice dispute and drafts a response grounded in the contract and correspondence.",
      description:
        "Resolves a customer or supplier invoice dispute. Uses Work IQ to collect the contract terms, purchase order, delivery confirmation, prior correspondence and internal discussion, then summarises each side's position and drafts a response. Use when an invoice is disputed, a short payment arrives, a supplier overbills, or the user asks what was agreed about a charge.",
      inputs: [
        "Invoice number, counterparty and the disputed amount or line.",
        "Whether this is a customer (AR) or supplier (AP) dispute.",
      ],
      workiq: [
        { tool: "retrieve", use: "Find the contract, PO, order form and delivery evidence.", example: "Fabrikam PO 4471 and delivery confirmation" },
        { tool: "ask", use: "Summarise correspondence about the charge from both sides.", example: "Emails with Fabrikam about invoice 88213 freight charges" },
        { tool: "fetch", use: "Read the key messages in full before quoting them.", example: "/me/messages/{id}" },
      ],
      steps: [
        "State the disputed amount and each party's claim.",
        "Compare the invoice with the contract, PO and delivery evidence line by line.",
        "Summarise the correspondence timeline and any commitments made.",
        "Assess the position: supported, partly supported or unsupported, with reasons.",
        "Draft a response and, if needed, a credit or rebill proposal for approval.",
      ],
      output: [
        "Position summary and recommended resolution.",
        "Line comparison: invoice, contract or PO, difference, evidence.",
        "Correspondence timeline.",
        "Draft response (unsent).",
      ],
      guardrails: ["Flag legal language, threats or settlement offers for Legal review instead of responding."],
      examples: [
        "Contoso short-paid invoice 20931 by 4,000. What happened and what should we say?",
        "Is Fabrikam's freight charge on invoice 88213 allowed under the contract?",
      ],
      related: ["quote-to-cash", "supplier-evaluation"],
    },
    {
      name: "finance-policy-qa",
      title: "Finance policy Q&A",
      summary: "Answers questions about finance policies and past rulings, citing the policy and precedent decisions.",
      description:
        "Answers finance policy questions, such as capitalisation, accruals, travel and expense, approval limits, procurement thresholds and revenue policy, by citing the current policy documents and past decisions found in Microsoft 365 through Work IQ. Use when someone asks whether something is allowed, who must approve it, how to treat a cost, or what was decided last time.",
      inputs: ["The question and any facts (amount, cost type, entity, dates)."],
      workiq: [
        { tool: "retrieve", use: "Find the current policy and delegation of authority.", example: "Capitalisation policy and delegation of authority matrix" },
        { tool: "ask", use: "Find previous rulings or controller guidance on similar questions.", example: "Has the controller ruled on capitalising implementation fees for SaaS before?" },
      ],
      steps: [
        "Find the governing policy and confirm it is the current version (date and owner).",
        "Apply it to the facts and quote the relevant clause.",
        "Add precedent decisions if they exist, with dates.",
        "Say clearly when the policy is silent or ambiguous and who decides.",
      ],
      output: ["Answer in one or two sentences.", "Policy basis with quoted clause.", "Precedents.", "Who to ask if unclear."],
      guardrails: ["Do not give tax or legal advice. Refer those questions to the right team."],
      examples: [
        "Can I capitalise these implementation fees?",
        "Who has to approve a 300k purchase order in Germany?",
        "Can I expense a team dinner for 12 people?",
      ],
    },
  ],
};
