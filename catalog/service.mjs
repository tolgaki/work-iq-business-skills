// Service vertical. Source scenarios: the "10 scenarios across 6 functions" slide, Service column.
// Skills with `scenario` map to a slide bullet. Skills without it are additions.

export default {
  id: "service",
  order: 3,
  vertical: "Service",
  plugin: "workiq-service",
  displayName: "Work IQ Service",
  tagline: "Resolve, escalate and improve support cases with the context spread across mail, Teams, files and case systems.",
  description:
    "Customer service skills for support agents, team leads, escalation engineers and service operations managers. Builds case briefs, root-cause analyses, knowledge-cited replies, SLA triage, escalation handoffs, voice-of-customer and operations reviews, grounded in Microsoft 365 email, meetings, Teams, files and connected case systems through Work IQ.",
  persona: "Support agents, team leads and service managers, escalation and incident engineers, knowledge managers and service operations analysts.",
  keywords: ["service", "customer-support", "case-management", "sla", "escalation", "knowledge-base", "voice-of-customer"],
  defaultPrompts: [
    "Brief me on case 01942 for Contoso before I call the customer.",
    "Which open cases are at risk of breaching SLA in the next 24 hours?",
    "Draft a reply to the Fabrikam login issue and cite the knowledge articles you used.",
  ],
  scenarios: [
    "Case-intake briefs",
    "Root-cause diagnosis",
    "Knowledge-cited replying",
    "SLA-risk triage",
    "Stalled-case re-engagement",
    "Manager interventions",
    "Escalation handoffs",
    "Voice-of-customer synthesis",
    "Service operations review",
    "Coaching and training",
  ],
  skills: [
    {
      name: "case-intake-brief",
      scenario: "Case-intake briefs",
      title: "Case-intake brief",
      summary: "Turns a new case into a one-page brief with the customer's history, entitlement, related cases and open questions.",
      description:
        "Builds a case-intake brief for a support agent picking up a new or newly assigned support case. Combines the case record with the customer's history found in Microsoft 365 through Work IQ: prior emails, Teams threads, account team notes, past cases, contracts and entitlements. Use when an agent picks up a case, asks to be briefed on a customer issue, wants context before a first call, or needs to know what has already been tried.",
      inputs: [
        "Case number, customer name or the customer's original email.",
        "Product or service area, if not obvious from the case.",
        "How far back to look for history. Default: 12 months.",
      ],
      workiqValue:
        "The case record shows the symptom; the context sits elsewhere. Work IQ finds the account manager's notes, the open renewal, the last escalation and the workaround someone already tried, so the agent starts informed instead of asking the customer to repeat themselves.",
      workiq: [
        { tool: "retrieve", use: "Read the case record from a case system (for example Dynamics 365, ServiceNow or Zendesk) through a Copilot connector: capabilities [GraphConnectors], strategy \"copilot\".", example: "Case 01942 for Contoso: status, severity, owner, SLA and notes" },
        { tool: "search_paths", use: "If retrieve finds nothing, look for a connector path for cases, then check its fields with get_schema and read it with call_function.", example: "support cases tickets connector" },
        { tool: "ask", use: "Summarise recent customer correspondence and internal discussion about the issue.", example: "What has Contoso told us about login failures in the last 30 days? Cite emails and Teams chats." },
        { tool: "retrieve", use: "Find the support contract, entitlement and account plan (capabilities [OneDriveAndSharePoint, Email]).", example: "Contoso premier support agreement and account plan" },
        { tool: "ask", use: "Find prior cases and escalations for the same customer or symptom.", example: "Previous Contoso cases or escalations about SSO or login errors" },
        { tool: "fetch", use: "Read the customer's original email in full, passing query with the task's intent, then follow its conversationId for the rest of the thread.", example: "/me/messages/{id}" },
      ],
      steps: [
        "Restate the customer's problem in one sentence, using their words where possible.",
        "Pull the case record through a Copilot connector with retrieve (GraphConnectors) or search_paths and call_function. If no connector exists, say so and use the email, case export or details the user provides.",
        "Ask Work IQ for customer history: recent correspondence, open escalations, renewals, account team concerns and prior cases with similar symptoms.",
        "Find the entitlement: support tier, SLA targets and named contacts.",
        "List what has already been tried, by whom and with what result.",
        "List the open questions for the customer and suggest the first diagnostic step.",
      ],
      output: [
        "Case summary: customer, issue, impact, severity, SLA clock.",
        "Customer context: tier, entitlement, account team, open renewals or escalations.",
        "History: related cases and past correspondence with dates.",
        "Already tried and results.",
        "Open questions and suggested first step.",
      ],
      guardrails: [
        "Include only the customer personal data the case needs. Do not copy contact details, payment data or credentials into the brief.",
        "If the severity in the case record does not match the impact the customer describes, flag it. Do not change it.",
      ],
      examples: [
        "Brief me on case 01942 before I call Contoso.",
        "I just got assigned the Fabrikam printing case. What do I need to know?",
        "What has this customer already tried for the sync error?",
      ],
      notFor:
        "Sales call preparation (use `customer-call-prep` in Work IQ Sales) or legal matter intake (use `legal-intake-triage` in Work IQ Legal).",
      related: ["case-root-cause-diagnosis", "knowledge-cited-reply", "sla-risk-triage", "customer-health-digest"],
    },
    {
      name: "case-root-cause-diagnosis",
      scenario: "Root-cause diagnosis",
      title: "Case root-cause diagnosis",
      summary: "Works out the likely root cause of a case by matching its symptoms to known issues, incidents, changes and similar resolved cases.",
      description:
        "Diagnoses the likely root cause of a support case for support agents and escalation engineers. Compares the symptoms, logs and timeline with known issues, recent incidents, release notes, change announcements and similar resolved cases found in Microsoft 365 and connected case systems through Work IQ. Use when an agent asks why something is happening, what caused a problem, whether this is a known issue, or what to try next on a hard case.",
      inputs: [
        "Case number or problem description, with symptoms, error messages and when it started.",
        "Logs, screenshots or diagnostic files, if available.",
        "Customer environment details (product version, region, configuration).",
      ],
      workiqValue:
        "The answer is often already known by someone: an engineering Teams channel discussing a regression, a release note, a resolved case with the same error. Work IQ searches across those so the agent tests the most likely cause first.",
      workiq: [
        { tool: "ask", use: "Find known issues, incidents and engineering discussion matching the symptoms.", example: "Any known issues or incidents with error 0x80070005 on sync since the November release?" },
        { tool: "retrieve", use: "Find release notes, change notices, troubleshooting guides and KB articles (capabilities [OneDriveAndSharePoint]).", example: "November release notes and sync troubleshooting guide" },
        { tool: "retrieve", use: "Search similar resolved cases and incidents in a connected case or incident system: capabilities [GraphConnectors], strategy \"copilot\". If no connector exists, say so and ask for a case export.", example: "Resolved cases or incidents with error 0x80070005 on sync" },
        { tool: "ask", use: "Read diagnostic files the user links, passing each file in fileUrls.", example: "Summarise the errors and timestamps in this diagnostic report (fileUrls: the case folder file)" },
        { tool: "ask", use: "Read log or CSV files the user links by passing them in fileUrls, and extract the error lines, timestamps and versions. If a log can't be read, ask the user to paste the relevant lines.", example: "fileUrls [sync.log]: list every error with timestamp, error code and client version" },
      ],
      steps: [
        "Build the symptom timeline: first occurrence, frequency, scope (one user, one tenant, many customers) and recent changes.",
        "Ask Work IQ for known issues, active incidents and engineering discussions that match the error or behaviour.",
        "Find similar resolved cases and how they were fixed.",
        "List candidate causes. For each, give the supporting evidence, the evidence against and a test to confirm it.",
        "Rank causes by likelihood and cost to test. Recommend the next diagnostic step.",
        "If several customers show the same pattern, flag a possible wider incident.",
      ],
      output: [
        "Most likely cause and confidence.",
        "Candidate causes table: cause, evidence for, evidence against, test, source.",
        "Similar resolved cases and their fixes.",
        "Recommended next step and what to ask the customer.",
        "Possible wider incident, if any.",
      ],
      guardrails: [
        "Say a root cause is confirmed only when a test or engineering finding confirms it. Otherwise call it likely.",
        "Do not recommend changes to the customer's production environment without a documented, cited procedure.",
      ],
      examples: [
        "Why does Contoso keep getting sync error 0x80070005?",
        "Is this a known issue or something new?",
        "We've tried everything on case 02231. What's the most likely cause?",
      ],
      related: ["case-intake-brief", "case-escalation-handoff", "case-to-knowledge-article"],
    },
    {
      name: "knowledge-cited-reply",
      scenario: "Knowledge-cited replying",
      title: "Knowledge-cited reply",
      summary: "Drafts a customer reply that answers the question and cites the knowledge articles and documents it relies on.",
      description:
        "Drafts a customer reply for a support agent working a case, grounded in approved knowledge articles, product documentation, policies and the case history found in Microsoft 365 through Work IQ. Every step or claim in the reply is backed by a cited source. Use when an agent asks to draft a response, answer a customer question, write troubleshooting steps or reply with knowledge base references.",
      inputs: [
        "The customer's message or case number.",
        "Tone and channel (email, chat, portal). Default: email in the house style.",
        "Any internal-only notes that must not appear in the reply.",
      ],
      workiqValue:
        "Good replies quote the current, approved answer. Work IQ finds the latest knowledge article, the product doc and the policy, and checks what was already sent to this customer, so the reply is accurate and does not repeat steps they already tried.",
      workiq: [
        { tool: "retrieve", use: "Find approved knowledge articles, product docs and support policies (capabilities [OneDriveAndSharePoint, GraphConnectors] when the knowledge base is a connector).", example: "Knowledge articles about resetting SSO configuration for tenant admins" },
        { tool: "ask", use: "Check what has already been sent to this customer on the case.", example: "What troubleshooting steps have we already sent Fabrikam about the login issue?" },
        { tool: "list_agents", use: "Find a specialised Copilot agent for support knowledge, if one exists.", example: "Agents for product support or knowledge base" },
        { tool: "fetch", use: "Read the customer's last message, passing query with the task's intent, and follow its conversationId to see the whole thread.", example: "/me/messages/{id}" },
        { tool: "do_action", use: "Optionally create a threaded reply draft to the customer's last message, only after approval.", example: "/me/messages/{id}/createReply", approval: true, effect: "saves-mail-draft" },
        { tool: "update_entity", use: "Fill the body of the reply draft that createReply returned, only after approval.", example: "/me/messages/{draft-id} with the approved reply body", approval: true, effect: "saves-mail-draft" },
      ],
      steps: [
        "Identify every question or request in the customer's message.",
        "Retrieve the approved knowledge for each one. Prefer the newest published version and note its date.",
        "Check the case history so the reply does not repeat steps already tried.",
        "Draft the reply: acknowledge, answer each point, give numbered steps, set expectations for next contact.",
        "Attach a citation to each step and list the articles at the end in customer-safe form.",
        "Ask: 'Save this as a reply draft in your Outlook Drafts folder? Nothing will be sent.' Only after approval, call createReply on the customer's message and fill the draft body. If the write is blocked, give the text to paste.",
      ],
      output: [
        "Draft reply, ready to edit.",
        "Knowledge used: article, version or date, link, and whether it is customer-facing.",
        "Questions the knowledge did not answer.",
        "Internal notes kept out of the reply.",
      ],
      guardrails: [
        "Cite only customer-facing articles in the reply. Internal-only articles can inform the agent but must not be quoted or linked to the customer.",
        "Do not promise fixes, dates, refunds or credits that no cited source supports.",
        "If no approved knowledge answers the question, say so instead of improvising steps.",
      ],
      examples: [
        "Draft a reply to Fabrikam's login issue and cite the KB articles.",
        "Write the troubleshooting steps for this customer's VPN error.",
        "Answer this customer question about our data retention policy.",
      ],
      related: ["case-intake-brief", "case-to-knowledge-article"],
    },
    {
      name: "sla-risk-triage",
      scenario: "SLA-risk triage",
      title: "SLA-risk triage",
      summary: "Ranks open cases by risk of breaching their SLA and recommends who should act on each one now.",
      description:
        "Triages a queue of open support cases by SLA risk for support team leads. Combines response and resolution targets with signals found in Microsoft 365 through Work IQ: waiting-on-us threads, unanswered customer emails, executive escalations and agent availability. Use when a lead asks which cases will breach SLA, what to work on first, how to prioritise the queue or who is overloaded.",
      inputs: [
        "Queue, team or list of cases. Work IQ can read a connected case system or an exported queue file.",
        "SLA policy (Work IQ can find it) and the time window. Default: next 24 hours.",
        "Team roster, if reassignment suggestions are wanted.",
      ],
      workiqValue:
        "The case system shows the SLA clock but not the full picture. Work IQ adds the unanswered customer email, the executive who just complained and the agent who is out tomorrow, so the triage reflects real risk.",
      workiq: [
        { tool: "retrieve", use: "Read open cases with SLA fields from the case system through a Copilot connector: capabilities [GraphConnectors], strategy \"copilot\".", example: "Open Tier 2 support cases with severity, SLA due time and owner" },
        { tool: "search_paths", use: "If retrieve does not return queue records, find the connector path, check fields with get_schema and read records with call_function. If no connector exists, ask for a queue export and say the triage uses it.", example: "support case queue SLA connector" },
        { tool: "retrieve", use: "Find the SLA policy and support tiers (capabilities [OneDriveAndSharePoint]).", example: "Customer support SLA policy and severity definitions" },
        { tool: "ask", use: "Find unanswered customer emails and escalation signals for cases in the queue.", example: "Customer emails about open cases that have had no reply for more than 8 hours" },
        { tool: "call_function", use: "Check assigned agents' calendars for availability.", example: "Free/busy for the Tier 2 team for the next 24 hours" },
      ],
      steps: [
        "List open cases with severity, SLA target, time remaining and owner, from the connector or the user's export. Say which source you used and if the list was truncated.",
        "Add Work IQ signals for the queue's cases only, within the SLA window: unanswered customer messages, executive or account team escalations, repeat contacts and pending internal dependencies.",
        "Score each case: breached, at risk, watch or on track. Give the reason.",
        "Check owner availability and load. Suggest reassignments where the owner is out or overloaded.",
        "Recommend the next action and owner for each at-risk case.",
      ],
      output: [
        "Queue summary: breached, at risk, watch and on track counts.",
        "At-risk cases: case, customer, severity, time to breach, reason, next action, owner, source.",
        "Load by agent and suggested reassignments.",
        "Draft nudges to owners (unsent).",
      ],
      guardrails: [
        "Suggest reassignments only. Do not reassign cases or change priorities in the case system.",
        "Use agent availability for planning only. Do not comment on why someone is unavailable.",
      ],
      examples: [
        "Which cases will breach SLA in the next 24 hours?",
        "Triage the Tier 2 queue and tell me what to work first.",
        "Who on my team is overloaded right now?",
      ],
      related: ["service-manager-intervention", "stalled-case-reengagement", "service-shift-handover"],
    },
    {
      name: "stalled-case-reengagement",
      scenario: "Stalled-case re-engagement",
      title: "Stalled-case re-engagement",
      summary: "Finds cases that have gone quiet, works out why, and drafts the message that gets each one moving again.",
      description:
        "Finds and restarts stalled support cases for support agents and team leads: cases waiting on the customer, on engineering or on a third party with no recent activity. Uses Work IQ to read the last exchanges in Microsoft 365 email and Teams, find who holds the next action and draft a re-engagement message. Use when a lead asks for stale cases, cases waiting on the customer, cases stuck with engineering, or help chasing a quiet case.",
      inputs: [
        "Queue, team or list of cases.",
        "Inactivity threshold. Default: no activity for 5 business days.",
        "Closure policy for unresponsive customers, if any (Work IQ can find it).",
      ],
      workiqValue:
        "A case looks stalled in the queue but the conversation may have moved to an engineer's chat or a customer's reply to the account manager. Work IQ finds the latest real activity and who is actually waiting on whom.",
      workiq: [
        { tool: "retrieve", use: "Read case status and last-activity dates through a case-system connector: capabilities [GraphConnectors], strategy \"copilot\". If no connector exists, ask for a case export.", example: "My open support cases with status and last modified date" },
        { tool: "ask", use: "Find the latest exchanges about each case across mail and Teams.", example: "Latest emails or chats about case 02231 with Northwind or engineering" },
        { tool: "fetch", use: "Read the last message in full, passing query with the task's intent, and follow its conversationId to see who replied last.", example: "/me/messages/{id}" },
        { tool: "retrieve", use: "Find the policy for closing unresponsive cases.", example: "Support policy for cases awaiting customer response" },
      ],
      steps: [
        "List cases with no activity beyond the threshold, from the connector or the user's export. Say which source you used.",
        "For each case, use Work IQ to find the last real exchange and who holds the next action: customer, agent, engineering or third party. Search only from the case's last recorded activity to now, and note any case you could not check.",
        "Classify the stall: waiting on customer, waiting on internal team, waiting on vendor, forgotten or resolved but not closed.",
        "Draft a short re-engagement message for each case, addressed to whoever holds the next action.",
        "Flag cases that meet the closure policy and propose closure wording for the agent to confirm.",
      ],
      output: [
        "Stalled cases summary by stall type.",
        "Case table: case, customer, days quiet, waiting on, last exchange, suggested action, source.",
        "Draft re-engagement messages (unsent).",
        "Cases eligible for closure under policy.",
      ],
      guardrails: [
        "Do not close or change the status of a case. Propose closure for the agent to confirm.",
        "Keep re-engagement messages neutral. Do not blame the customer or another team.",
      ],
      examples: [
        "Which of my cases have gone quiet for more than a week?",
        "Draft follow-ups for cases waiting on the customer.",
        "Which cases are stuck with engineering and who should I chase?",
      ],
      related: ["sla-risk-triage", "case-escalation-handoff"],
    },
    {
      name: "service-manager-intervention",
      scenario: "Manager interventions",
      title: "Service manager intervention",
      summary: "Spots the cases and customers that need a manager to step in now, and prepares the manager to act.",
      description:
        "Identifies, for service managers, the support cases and customer relationships that need a service manager to intervene: angry or executive escalations, repeat contacts, breached SLAs, at-risk renewals and agents who are stuck. Uses Work IQ to read sentiment and escalation signals across Microsoft 365 email, Teams and meetings, then prepares a brief and talking points. Use when a manager asks where to step in, which customers are unhappy, or how to prepare for an escalation call.",
      inputs: [
        "Team, queue or customer list in scope, and the time window. Default: last 7 days.",
        "Intervention criteria, if different from the default (executive contact, two or more reopenings, breach, negative sentiment, renewal within 90 days).",
      ],
      workiqValue:
        "Signals that need a manager rarely sit in one place: a frustrated email to the account executive, a renewal at risk mentioned in a forecast call, an agent asking for help in a chat. Work IQ pulls them together so the manager acts before the customer escalates further.",
      workiq: [
        { tool: "ask", use: "Find escalation and negative sentiment signals from customers and account teams.", example: "Customers who complained about support or asked for a manager in the last 7 days" },
        { tool: "ask", use: "Find renewals or deals at risk linked to support issues.", example: "Renewals in the next 90 days where support problems were mentioned" },
        { tool: "retrieve", use: "Read case history, reopen counts and escalation flags through a case-system connector: capabilities [GraphConnectors], strategy \"copilot\". If no connector exists, ask for a case export and say so.", example: "Support cases reopened twice or flagged for escalation in the last 7 days" },
        { tool: "call_function", use: "Find a time for an intervention call.", example: "Free/busy for me and the Contoso account executive this week" },
      ],
      steps: [
        "Collect candidate cases and customers from the case connector or the user's export, plus Work IQ signals within the time window.",
        "Score each against the intervention criteria and keep the ones that need a manager.",
        "For each, summarise what happened, what the customer wants, what has been offered and the business impact.",
        "Recommend the type of intervention: call the customer, unblock engineering, support the agent, or reset expectations.",
        "Draft talking points and an internal note to the account team (unsent).",
      ],
      output: [
        "Interventions needed now, ranked by impact.",
        "Per case or customer: situation, customer ask, business impact, recommended intervention, sources.",
        "Talking points for each call.",
        "Draft internal notes (unsent).",
      ],
      guardrails: [
        "Describe customer sentiment with quotes and dates. Do not label individuals.",
        "Do not commit to credits, refunds or exceptions in talking points. List them as options needing approval.",
      ],
      examples: [
        "Which customers need me to step in this week?",
        "Prepare me for the escalation call with Contoso at 3pm.",
        "Which agents are stuck and need my help?",
      ],
      related: ["sla-risk-triage", "case-escalation-handoff", "service-agent-coaching"],
    },
    {
      name: "case-escalation-handoff",
      scenario: "Escalation handoffs",
      title: "Case escalation handoff",
      summary: "Packages a case for escalation to a higher tier, engineering or another team so nobody has to ask the customer again.",
      description:
        "Prepares an escalation handoff for a support agent moving a case to Tier 2 or 3, engineering, a product team, a partner or another region. Collects the timeline, diagnostics, steps tried, customer impact and commitments from Microsoft 365 email, Teams and files through Work IQ, and formats them to the receiving team's template. Use when an agent asks to escalate a case, write an escalation summary, hand off to engineering or brief the next owner.",
      inputs: [
        "Case number and the receiving team.",
        "The receiving team's escalation template or required fields (Work IQ can find it).",
        "Why the case is being escalated.",
      ],
      workiqValue:
        "Escalations bounce back when evidence is missing. Work IQ gathers the logs, repro steps, customer commitments and internal chats in one pass, so the handoff meets the receiving team's bar the first time.",
      workiq: [
        { tool: "retrieve", use: "Find the receiving team's escalation template and criteria.", example: "Engineering escalation template and acceptance criteria for sync issues" },
        { tool: "ask", use: "Build the case timeline and list everything tried and promised.", example: "Timeline of case 02231: what was tried, what was promised to Northwind, and by whom" },
        { tool: "ask", use: "Read logs, diagnostic reports and repro documents attached to the case, passing each file in fileUrls.", example: "List the errors, timestamps and affected users in these diagnostic files (fileUrls: the case folder files)" },
        { tool: "retrieve", use: "Identify the receiving team's escalation channel from recent Teams activity (capabilities [TeamsMessages]) so the user can confirm it.", example: "Teams channel where Sync engineering accepts escalations" },
        { tool: "create_entity", use: "Optionally post the handoff to the channel the user confirmed, only after the user approves posting it now.", example: "Post the handoff text to the confirmed Sync escalations channel", approval: true, effect: "publishes" },
      ],
      steps: [
        "Confirm the receiving team, its template and its acceptance criteria.",
        "Build the timeline: reported, triaged, steps tried and results, customer contacts and commitments.",
        "Collect evidence: logs, repro steps, environment, affected users, business impact.",
        "Check the handoff against the acceptance criteria and list anything missing.",
        "Write the handoff in the receiving team's template, with a clear ask and the next customer update due.",
        "Give the user the handoff text to paste into the escalation channel or ticket. This is the default.",
        "If the user wants it posted for them, identify the channel with retrieve, show the team and channel name, and stop if more than one channel matches. Then ask: 'Post this now to the {channel} channel? Everyone in the channel will see it.' Post only after a yes.",
      ],
      output: [
        "Escalation summary: case, customer, severity, ask of the receiving team.",
        "Timeline with sources.",
        "Evidence checklist: provided and missing.",
        "Customer commitments and next update due.",
        "Handoff text in the receiving team's format.",
      ],
      guardrails: [
        "Remove or mask customer personal data not needed by the receiving team, especially when escalating to a partner or another region.",
        "Do not overstate severity to speed up acceptance. Use the impact the evidence supports.",
      ],
      examples: [
        "Escalate case 02231 to Sync engineering.",
        "Write the Tier 3 handoff for the Contoso outage case.",
        "What's missing before engineering will accept this escalation?",
      ],
      related: ["case-root-cause-diagnosis", "service-manager-intervention", "service-shift-handover"],
    },
    {
      name: "voice-of-customer-synthesis",
      scenario: "Voice-of-customer synthesis",
      title: "Voice-of-customer synthesis",
      summary: "Turns cases, complaints, surveys and account conversations into ranked customer themes with quotes and business impact.",
      description:
        "Synthesises voice-of-customer insight for service leaders, support operations and product teams from support cases, complaint emails, survey results, customer meetings and account team discussion found in Microsoft 365 and connected systems through Work IQ. Groups feedback into themes, sizes each one and backs it with quotes. Use when asked for top customer pain points, what customers say about a product or release, feedback for a product team, or a VoC report.",
      inputs: [
        "Scope: product, feature, segment or customer list, and the time window. Default: last 90 days.",
        "Sources to include (cases, surveys, customer meetings, account emails).",
        "Audience for the report (product team, leadership, support).",
      ],
      workiqValue:
        "Customer feedback is scattered: cases in one system, survey exports on SharePoint, frustrations in account emails and meeting recaps. Work IQ reads across them so themes are counted once and backed by real quotes.",
      workiq: [
        { tool: "retrieve", use: "Read case, CSAT or NPS records from connected feedback systems: capabilities [GraphConnectors], strategy \"copilot\". If no connector exists, ask for an export and say so.", example: "Support tickets and CSAT verbatims about the billing portal since 2026-09-01T00:00:00-07:00" },
        { tool: "ask", use: "Summarise customer feedback themes from mail, meetings and Teams.", example: "What have customers complained about regarding the new billing portal since September? Cite sources." },
        { tool: "retrieve", use: "Find survey exports, prior VoC reports and product feedback files (capabilities [OneDriveAndSharePoint]).", example: "Q3 CSAT survey results and last VoC report" },
        { tool: "ask", use: "Read survey or case export files, passing each file in fileUrls.", example: "Group the verbatims in this file into themes with counts (fileUrls: Q3 CSAT verbatims workbook)" },
      ],
      steps: [
        "Confirm scope, window, sources and audience.",
        "Collect feedback from each source and note its volume and date range.",
        "Group feedback into themes. Merge duplicates across sources.",
        "Size each theme: number of customers, cases, revenue or tier affected where available, and trend versus the prior period.",
        "Pick two or three representative quotes per theme.",
        "Recommend actions and owners for the top themes.",
      ],
      output: [
        "Top themes and why they matter.",
        "Theme table: theme, volume, customers affected, trend, example quotes, sources.",
        "Emerging themes to watch.",
        "Recommended actions and owners.",
      ],
      guardrails: [
        "Anonymise quotes for audiences outside support unless the user asks otherwise. Remove names, emails and phone numbers.",
        "Separate counted evidence from anecdote. Do not extrapolate a theme from one loud customer.",
      ],
      examples: [
        "What are the top customer pain points this quarter?",
        "What are customers saying about the new billing portal?",
        "Build a VoC summary for the product team on the mobile app.",
      ],
      notFor:
        "Marketing message testing, persona work or campaign insight (use `marketing-customer-signal-synthesis` in Work IQ Marketing). For one account's service health, use `customer-health-digest`.",
      related: ["service-operations-review", "case-to-knowledge-article", "customer-health-digest"],
    },
    {
      name: "service-operations-review",
      scenario: "Service operations review",
      title: "Service operations review",
      summary: "Prepares the weekly, monthly or quarterly service review with metrics, the stories behind them and actions.",
      description:
        "Prepares a service operations review for service leaders and operations analysts: volume, backlog, SLA attainment, CSAT, first-contact resolution, escalations and staffing, explained with the incidents, decisions and changes found in Microsoft 365 through Work IQ. Use when a service leader asks for a weekly or monthly ops review, a QBR support section, an explanation of a metric change or an action tracker update.",
      inputs: [
        "Period and comparison (prior period, target).",
        "Metrics source: a dashboard export, workbook or connected system.",
        "Last review's deck or actions, if any (Work IQ can find them).",
      ],
      workiqValue:
        "Metrics say what moved; Work IQ finds why. It links a backlog spike to a release, an SLA dip to an outage and a CSAT drop to a policy change, and checks whether last review's actions were done.",
      workiq: [
        { tool: "retrieve", use: "Find the last review deck, action tracker and metrics workbook (capabilities [OneDriveAndSharePoint]).", example: "October service ops review deck and action tracker" },
        { tool: "retrieve", use: "Read case volume, SLA attainment or CSAT from a connected case or workforce system: capabilities [GraphConnectors], strategy \"copilot\". Use search_paths and call_function for a connector path if needed. If no connector exists, ask for a metrics export.", example: "November case volume, SLA attainment and CSAT by queue" },
        { tool: "ask", use: "Read the metrics export or workbook the user names, passing it in fileUrls.", example: "Extract November volume, backlog, SLA attainment and CSAT by week (fileUrls: the metrics workbook)" },
        { tool: "ask", use: "Find the incidents, releases and decisions behind metric changes.", example: "What incidents or releases drove case volume up in the week of 10 November?" },
        { tool: "ask", use: "Check progress on last review's actions.", example: "Updates on actions from the October service review" },
      ],
      steps: [
        "Load the metrics from the connector, export or workbook and say which. Compare with the prior period and targets.",
        "Flag material movements and ask Work IQ for the cause of each one.",
        "Review last period's actions: done, in progress, overdue, with evidence.",
        "Summarise top incidents and escalations and their customer impact.",
        "Propose actions with owners and dates for the next period.",
      ],
      output: [
        "Headline: three things leadership needs to know.",
        "Metrics table: metric, actual, prior, target, change, explanation, source.",
        "Top incidents and escalations.",
        "Action tracker: last period's status and proposed new actions.",
      ],
      guardrails: [
        "Never invent a metric. Every number comes from the user's data or a cited file; say which.",
        "Report team performance in aggregate. Keep individual agent performance out of the ops review unless the user asks.",
      ],
      examples: [
        "Prepare the November service ops review.",
        "Why did SLA attainment drop last week?",
        "Update the action tracker from last month's review.",
      ],
      notFor:
        "Company-wide metric exceptions for executives (use `exec-performance-exceptions` in Work IQ Executives).",
      related: ["voice-of-customer-synthesis", "sla-risk-triage", "service-agent-coaching"],
    },
    {
      name: "service-agent-coaching",
      scenario: "Coaching and training",
      title: "Service agent coaching",
      summary: "Builds coaching plans and training material from real case work, quality reviews and knowledge gaps.",
      description:
        "Creates coaching plans for support agents and training material for teams. Uses Work IQ to find quality review notes, case examples, customer feedback, knowledge gaps and training content in Microsoft 365, then proposes focus areas, practice scenarios and one-to-one talking points. Use when a team lead asks how to coach an agent, prepare a one-to-one, build training on a topic, or onboard a new agent.",
      inputs: [
        "Who: one agent (for a one-to-one) or a team (for training).",
        "Focus area, if known (product area, soft skills, process, tools).",
        "Quality review rubric or competency framework (Work IQ can find it).",
      ],
      workiqValue:
        "Good coaching uses real examples. Work IQ finds the cases, quality reviews and customer comments that show a skill done well or poorly, plus the training material that already exists, so the plan is specific and not generic advice.",
      workiq: [
        { tool: "retrieve", use: "Find the quality rubric, competency framework and existing training material.", example: "Support quality review rubric and SSO troubleshooting training deck" },
        { tool: "ask", use: "Find quality review notes and feedback the lead has access to for the agent or team.", example: "Quality review notes and customer praise or complaints for my team in October" },
        { tool: "ask", use: "Find topics where agents often ask for help or escalate.", example: "Questions agents asked most in the support help channel this month" },
        { tool: "call_function", use: "Find time for the coaching session.", example: "Free/busy for me and Priya next week" },
      ],
      steps: [
        "Confirm the scope and the rubric or framework.",
        "Collect evidence: quality reviews, case examples, customer feedback and help requests.",
        "Identify two or three focus areas with examples of good and weak practice.",
        "Match each focus area to existing training or knowledge. Note gaps where none exists.",
        "Draft a coaching plan or training outline with practice scenarios built from anonymised cases.",
        "Draft one-to-one talking points that start with strengths.",
      ],
      output: [
        "Focus areas and the evidence for each.",
        "Coaching plan: goal, actions, practice scenarios, measure, review date.",
        "Training material to reuse and gaps to fill.",
        "One-to-one talking points.",
      ],
      guardrails: [
        "Use coaching evidence for development only. Do not produce ratings, rankings or performance judgements for HR purposes.",
        "Anonymise customer details in practice scenarios.",
        "Only use feedback the user is entitled to see. Do not search other people's mailboxes beyond what Work IQ returns for the user.",
      ],
      examples: [
        "Help me prepare a coaching one-to-one with Priya.",
        "Build a training session on SSO troubleshooting from recent cases.",
        "What should a new agent on my team learn first?",
      ],
      related: ["service-operations-review", "case-to-knowledge-article"],
    },
    {
      name: "service-shift-handover",
      title: "Service shift handover",
      summary: "Writes the end-of-shift or follow-the-sun handover: open critical cases, promises due and what the next shift must do first.",
      description:
        "Writes a support shift or follow-the-sun handover for support agents and team leads handing work between shifts, teams or regions. Uses Work IQ to collect the critical and at-risk cases, customer promises due, open incidents and unanswered threads from Microsoft 365 email, Teams and connected case systems during the shift. Use when an agent or lead asks for a shift handover, an end-of-day summary, a regional handoff or what the next shift needs to know.",
      inputs: [
        "Team or queue, and the shift window. Default: the last 8 hours.",
        "Receiving team or region.",
        "Handover template, if the team has one (Work IQ can find it).",
      ],
      workiqValue:
        "Handover notes often miss the promise made in a chat or the customer who emailed at the end of the shift. Work IQ scans the shift's mail, chats and case activity so nothing falls between time zones.",
      workiq: [
        { tool: "retrieve", use: "Read open and recently updated cases through a case-system connector: capabilities [GraphConnectors], strategy \"copilot\". If no connector exists, ask for a queue export.", example: "Support cases updated since 2026-12-02T07:00:00-08:00 with severity and SLA due time" },
        { tool: "fetch", use: "Read the shared support mailbox or the user's inbox for the shift window only, with $top=100 and query set to the task's intent.", example: "/me/mailFolders/inbox/messages?$filter=receivedDateTime ge 2026-12-02T07:00:00-08:00&$top=100" },
        { tool: "ask", use: "Find customer commitments, unanswered messages and incidents from the shift.", example: "Promises made to customers or open incidents discussed in the support channel in the last 8 hours" },
        { tool: "retrieve", use: "Find the team's handover template.", example: "EMEA to Americas support handover template" },
        { tool: "create_entity", use: "Optionally post the handover to the team channel, only after the user approves posting it now.", example: "Post the handover text to the Support Handover channel", approval: true, effect: "publishes" },
      ],
      steps: [
        "List critical and at-risk cases updated during the shift, with SLA time remaining, from the connector or the user's export.",
        "Read mail and chats for the shift window only (offset-bearing start and end times, $top=100). If a page comes back full, split the window, and report any part of the shift you could not cover.",
        "Find commitments due in the next shift: callbacks, updates, fixes promised.",
        "Note open incidents and their current status.",
        "Order the next shift's first actions by urgency.",
        "Write the handover in the team's template and give the user the text to paste. This is the default.",
        "If the user wants it posted for them, ask: 'Post this now to the {channel} channel? Everyone in the channel will see it.' Post only after a yes.",
      ],
      output: [
        "First actions for the next shift.",
        "Critical cases: case, customer, status, next step, due, source.",
        "Commitments due.",
        "Open incidents and watch items.",
      ],
      guardrails: ["Keep the handover to case numbers and business facts. Leave customer contact details in the case system."],
      examples: [
        "Write the shift handover for the Americas team.",
        "What does APAC need to know when they pick up our queue?",
        "Summarise my shift and the promises I made.",
      ],
      related: ["sla-risk-triage", "case-escalation-handoff", "major-incident-comms"],
    },
    {
      name: "case-to-knowledge-article",
      title: "Case-to-knowledge article",
      summary: "Turns resolved cases into draft knowledge articles, and finds gaps where agents keep solving the same problem without an article.",
      description:
        "Drafts knowledge base articles for support agents and knowledge managers from resolved support cases and the troubleshooting discussed in Microsoft 365 email and Teams. Uses Work IQ to collect the symptom, cause, fix and verification steps, checks existing articles for duplicates and finds recurring issues with no article. Use when someone asks to write a KB article from a case, capture a fix, find knowledge gaps or update an outdated article.",
      inputs: [
        "Resolved case number or a description of the fix, or a topic to scan for gaps.",
        "Knowledge article template and audience (internal or customer-facing). Work IQ can find the template.",
      ],
      workiqValue:
        "The real fix is often in an engineer's chat or a long email thread, not the case notes. Work IQ pulls it together and checks the existing knowledge base, so new articles are accurate and not duplicates.",
      workiq: [
        { tool: "ask", use: "Collect the symptom, cause, fix and verification from case discussion.", example: "How was case 02231 resolved? Include the steps from the engineering chat." },
        { tool: "retrieve", use: "Find existing articles on the topic and the article template (capabilities [OneDriveAndSharePoint, GraphConnectors]).", example: "Knowledge articles about sync error 0x80070005 and the KB article template" },
        { tool: "retrieve", use: "Count how often the issue recurs in a connected case or knowledge system: capabilities [GraphConnectors], strategy \"copilot\". If no connector exists, say the reuse estimate comes from mail and Teams only.", example: "Resolved cases mentioning sync error 0x80070005 this quarter" },
      ],
      steps: [
        "Collect the resolution story: symptom, environment, cause, fix, verification.",
        "Search existing knowledge. If an article exists, propose an update instead of a new article.",
        "Draft the article in the template: title in the customer's words, symptoms, cause, resolution steps, applies to.",
        "Estimate reuse: how many similar cases or questions Work IQ found.",
        "Return the article as Markdown for the user to paste into the knowledge system or a document, and list reviewers (subject matter expert, knowledge manager).",
      ],
      output: [
        "Draft article or proposed update, in Markdown.",
        "Duplicate check: related articles and how this one differs.",
        "Reuse estimate with sources.",
        "Suggested reviewers.",
      ],
      guardrails: [
        "Strip customer names, tenant IDs, logs with personal data and internal-only details from customer-facing drafts.",
        "Mark the draft unpublished. Publishing goes through the knowledge manager's review.",
      ],
      examples: [
        "Write a KB article from case 02231.",
        "Which issues did we solve more than five times this quarter without an article?",
        "Update the SSO reset article with the fix from last week.",
      ],
      related: ["knowledge-cited-reply", "case-root-cause-diagnosis", "voice-of-customer-synthesis"],
    },
    {
      name: "major-incident-comms",
      title: "Major incident communications",
      summary: "Drafts customer and internal status updates during an outage or major incident, consistent with the latest engineering facts.",
      description:
        "Drafts communications for incident managers and support leads during an outage or major service incident: customer status updates, account team briefings, executive summaries and the post-incident customer summary. Uses Work IQ to read the incident bridge chat, engineering updates and customer reports in Microsoft 365, and keeps every message consistent with the latest confirmed facts. Use when there is an outage, incident or service degradation and someone asks for a status update, customer notice, executive brief or post-incident summary.",
      inputs: [
        "Incident ID or name, affected service and regions.",
        "Audiences needed: customers, account teams, executives, support agents.",
        "Communications template and cadence (Work IQ can find them).",
      ],
      workiqValue:
        "During an incident, facts change every few minutes in the bridge chat. Work IQ reads the latest engineering updates and the customer reports coming in, so each update states what is confirmed and nothing more.",
      workiq: [
        { tool: "ask", use: "Summarise the latest confirmed facts from the incident bridge and engineering updates.", example: "Latest confirmed status of the EU sign-in incident from the bridge chat in the last 30 minutes" },
        { tool: "ask", use: "Find affected customers and what they have reported.", example: "Customers who reported sign-in failures since 09:00 today" },
        { tool: "retrieve", use: "Find the incident communications template and prior updates.", example: "Major incident customer communication template and earlier updates for INC-4471" },
        { tool: "retrieve", use: "Read incident and service health records from a connected incident system: capabilities [GraphConnectors], strategy \"copilot\". If no connector exists, rely on the bridge chat and say so.", example: "INC-4471 status, impact, affected regions and timeline" },
        { tool: "create_entity", use: "Optionally save each customer or account-team email as a new message in Drafts, only after approval. Nothing is sent.", example: "/me/messages with subject, recipients and body for the account team briefing", approval: true, effect: "saves-mail-draft" },
        { tool: "create_entity", use: "Optionally post the internal status update to the incident or support channel, only after the user approves posting it now.", example: "Post the status update text to the confirmed incident channel", approval: true, effect: "publishes" },
      ],
      steps: [
        "Establish the confirmed facts: start time, impact, scope, current status, workaround, next update time.",
        "Separate confirmed facts from hypotheses still under investigation.",
        "Draft one message per audience in its template and tone. Customers get impact, workaround and next update; executives get impact, customer exposure and risk.",
        "Compare with the previous update and highlight what changed.",
        "List affected customers and account owners for targeted outreach.",
        "Give the user every message as text to paste. This is the default.",
        "For emails, ask: 'Save these emails in your Outlook Drafts folder? Nothing will be sent.' For a channel update, ask: 'Post this now to the {channel} channel? Everyone in the channel will see it.' Act only on a yes for that specific item.",
        "After resolution, draft the post-incident customer summary from the confirmed timeline.",
      ],
      output: [
        "Current status in one paragraph.",
        "Message text per audience, ready to paste. Nothing is sent or posted.",
        "What changed since the last update.",
        "Affected customers and owners.",
        "Next update time.",
      ],
      guardrails: [
        "State a root cause or a time to resolve only when engineering has confirmed it, and cite that confirmation.",
        "Do not name other customers in a customer-facing message.",
        "Route any message that admits liability, offers credits or mentions security or data exposure to Legal or the incident commander before use.",
      ],
      examples: [
        "Draft the next customer update for the EU sign-in outage.",
        "Brief the account teams on which customers are affected by INC-4471.",
        "Write the post-incident summary for customers.",
      ],
      related: ["service-shift-handover", "case-root-cause-diagnosis", "service-manager-intervention"],
    },
    {
      name: "customer-health-digest",
      title: "Customer service health digest",
      summary: "Summarises one account's service health for its account team: open cases, escalations, sentiment, SLA misses and risks to the renewal.",
      description:
        "Builds a per-account service health digest for account managers, customer success managers and service leads who own a customer relationship. Combines open and recent cases, escalations, SLA misses and customer sentiment from connected case systems and Microsoft 365 email, Teams and meetings through Work IQ, and flags the service issues that could affect a renewal or expansion. Use when someone asks how an account is doing from a support point of view, which service problems to raise before a QBR or renewal, or for a weekly service health note on key accounts.",
      inputs: [
        "Account name or list of accounts.",
        "Time window. Default: last 90 days, with the last 14 days called out.",
        "Renewal date and support tier, if known (Work IQ can find them).",
      ],
      workiqValue:
        "The account team sees the relationship; support sees the cases. Work IQ joins them: the open Sev 2 case, the angry email to the executive sponsor, the SLA miss last month and the renewal in 60 days, so the account team walks into the next conversation knowing what the customer will raise.",
      workiq: [
        { tool: "retrieve", use: "Read the account's open and recent cases, escalations and SLA results through a case-system connector: capabilities [GraphConnectors], strategy \"copilot\".", example: "Contoso support cases opened or updated since 2026-09-03T00:00:00-07:00 with severity, status and SLA result" },
        { tool: "search_paths", use: "If retrieve returns nothing, find the case connector path, check fields with get_schema and read records with call_function. If no connector exists, ask for a case export and say the digest uses it.", example: "support cases by account connector" },
        { tool: "ask", use: "Summarise customer sentiment and escalations across mail, Teams and meetings, with quotes and dates.", example: "How has Contoso talked about our support in the last 90 days? Cite complaints, praise and escalations to executives." },
        { tool: "retrieve", use: "Find the support agreement, account plan and renewal details (capabilities [OneDriveAndSharePoint, Email]).", example: "Contoso support agreement, account plan and renewal date" },
        { tool: "ask", use: "Find upcoming customer meetings and open commitments the account team made about service issues.", example: "Meetings with Contoso in the next 30 days and promises made about open support issues" },
      ],
      steps: [
        "Confirm the account, window and renewal date. Say where each came from.",
        "Pull open and recent cases from the connector or the user's export: count by severity and status, age of the oldest open case, reopenings and SLA misses. Report if the list was truncated.",
        "List escalations: who escalated, to whom, when, and the current state.",
        "Read sentiment from mail, Teams and meeting recaps in the window. Quote the customer with dates; do not score individuals.",
        "Rate overall service health (healthy, watch, at risk) and give the reasons with sources.",
        "Flag renewal-relevant risks: unresolved high-severity cases, repeated SLA misses, executive complaints or open commitments near the renewal date.",
        "Recommend actions for the account team and support, with owners, and talking points for the next customer meeting.",
      ],
      output: [
        "Health rating and the three facts behind it.",
        "Case summary: open by severity, oldest open case, reopenings, SLA misses, with sources.",
        "Escalations and customer sentiment with dated quotes.",
        "Renewal-relevant risks and recommended actions with owners.",
        "Talking points for the next customer meeting.",
      ],
      guardrails: [
        "Keep case detail at the level the account team needs. Leave customer contact data, logs and internal-only engineering notes out.",
        "Do not promise fixes, credits or dates in talking points. List them as options needing approval.",
      ],
      examples: [
        "How healthy is Contoso from a support point of view?",
        "What service issues will Fabrikam raise at the renewal meeting?",
        "Give me a service health digest for my top five accounts.",
      ],
      notFor:
        "Full account updates across sales activity (use `weekly-account-intelligence` in Work IQ Sales) or the complete QBR and renewal pack (use `qbr-renewal-review` in Work IQ Sales). For themes across many customers, use `voice-of-customer-synthesis`.",
      related: ["service-manager-intervention", "voice-of-customer-synthesis", "case-intake-brief", "sla-risk-triage"],
    },
  ],
};
