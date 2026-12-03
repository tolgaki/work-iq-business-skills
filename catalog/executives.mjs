// Executives vertical. Source scenarios: the "10 scenarios across 6 functions" slide, Executives column.
// Skills with `scenario` map to a slide bullet. Skills without it are additions.

export default {
  id: "executives",
  order: 5,
  vertical: "Executives",
  plugin: "workiq-executives",
  displayName: "Work IQ Executives",
  tagline: "Run the week, prepare the board and decide with evidence, using the context in mail, meetings and files.",
  description:
    "Executive skills for leaders, chiefs of staff and executive assistants. Builds daily command-center views, inbox triage, board packs, leadership and weekly briefs, decision briefs, memos and decks, out-of-office handoffs and commitment tracking, grounded in Microsoft 365 email, calendar, meetings, Teams and files through Work IQ.",
  persona: "Executives and senior leaders, chiefs of staff, executive assistants and business managers.",
  keywords: ["executives", "chief-of-staff", "executive-assistant", "board", "briefing", "leadership"],
  defaultPrompts: [
    "Give me my command center for today: what needs me, what's at risk and what can wait.",
    "Prepare the pre-read and talking points for next Thursday's board meeting.",
    "Write a cited decision brief on whether we consolidate the two EMEA support centres.",
  ],
  scenarios: [
    "Executive command center",
    "Inbox triage at scale",
    "Board prep",
    "Cross-org leadership briefs",
    "Weekly synthesis and prep",
    "Topic and relationship briefings",
    "Performance and exception analytics",
    "Cited decision briefs",
    "Delegated memo and deck",
    "Out-of-office handoffs",
  ],
  skills: [
    {
      name: "exec-command-center",
      scenario: "Executive command center",
      title: "Executive command center",
      summary: "Shows on one page what needs the executive today: decisions, meetings, at-risk items and messages from key people.",
      description:
        "Builds a daily command center for an executive, chief of staff or executive assistant from Microsoft 365 through Work IQ: today's meetings and what each needs, decisions waiting on the executive, urgent mail and Teams messages from key people, escalations and deadlines this week. Use when a leader or their support staff asks for a morning brief, a daily dashboard, what needs me today, what's on my plate, or what is at risk this week.",
      inputs: [
        "Whose day: the user's own, or an executive the user supports with delegate access.",
        "Time window. Default: today, with a look-ahead to the end of the week.",
        "Key people and priorities to weight (direct reports, board members, top customers, current initiatives). Work IQ can infer frequent contacts.",
      ],
      workiqValue:
        "An executive's day is spread across calendar, mail, Teams and shared files. Work IQ reads them together, so the brief connects each meeting to the thread, deck or decision behind it instead of listing events.",
      workiq: [
        { tool: "fetch", use: "Read today's and this week's calendar, bounded by an offset time window. Use /users/{exec}/calendarView when working for another executive.", example: "/me/calendarView?startDateTime=2026-12-03T00:00:00-08:00&endDateTime=2026-12-06T00:00:00-08:00&$top=100&$select=subject,start,end,organizer,attendees,isOnlineMeeting,bodyPreview" },
        { tool: "ask", use: "Find decisions, approvals and replies waiting on the executive.", example: "What decisions or approvals are people waiting on me for? Check mail and Teams from the last 7 days." },
        { tool: "retrieve", use: "Find escalations and urgent items from key people, scoped with capabilities Email and TeamsMessages.", example: "capabilities [Email, TeamsMessages]: urgent or escalated messages from my direct reports and the CFO since yesterday" },
        { tool: "retrieve", use: "Find pre-reads and decks attached to today's meetings, scoped with capabilities Meetings and OneDriveAndSharePoint.", example: "capabilities [Meetings, OneDriveAndSharePoint]: pre-read for the 10:00 product portfolio review" },
        { tool: "do_action", use: "Save an approved reply to one top item in Drafts.", example: "/me/messages/{id}/createReply", approval: true, effect: "saves-mail-draft" },
        { tool: "create_entity", use: "Block approved focus or prep time as a private hold without attendees.", example: "/me/events with subject 'Prep: board pre-read', showAs busy, no attendees", approval: true, effect: "creates-private-item" },
      ],
      steps: [
        "Confirm whose day it is. Read that calendar for the window with an offset time window and $top=100. If the page is full or has @odata.nextLink, split the window by day and report any range not read.",
        "For each meeting note the purpose, organiser, attendees and any pre-read.",
        "Ask Work IQ for decisions and approvals waiting on the executive, with who asked and when.",
        "Find urgent or escalated messages from key people and summarise each in one line.",
        "Flag at-risk items: conflicts, meetings with no agenda or pre-read, deadlines this week, threads where the executive is blocking others.",
        "Rank everything into Act now, Decide today, Prepare and Can wait.",
        "Offer reply text and calendar suggestions for the top items. Ask: 'Save this reply in your Drafts? Nothing is sent.' or 'Add a private hold with no attendees at 14:00?' Act only on what the user approves. Never move or decline meetings with others.",
      ],
      output: [
        "Today at a glance: meetings, decisions due, top risks.",
        "Meetings table: time, meeting, purpose, what is needed from the executive, pre-read link.",
        "Decisions and approvals waiting: item, requester, since, source.",
        "At-risk and escalated items with owner and source.",
        "Can wait: items safe to defer or delegate, with a suggested delegate.",
      ],
      guardrails: [
        "When working for another executive, use only what delegate access exposes. Do not infer private meeting details marked private.",
        "Keep the brief to the executive and their support staff. Do not paste calendar details into shared channels.",
      ],
      examples: [
        "What needs me today?",
        "Build Alex's command center for tomorrow. I'm his chief of staff.",
        "What's at risk this week and what can I push?",
      ],
      related: ["exec-inbox-triage", "exec-weekly-synthesis", "exec-commitment-tracker"],
    },
    {
      name: "exec-inbox-triage",
      scenario: "Inbox triage at scale",
      title: "Executive inbox triage",
      summary: "Sorts a large executive inbox into reply, delegate, read and archive, and drafts the replies and handoffs.",
      description:
        "Triages a high-volume executive inbox through Work IQ, for an executive or for the executive assistant or chief of staff who runs their mailbox. Reads the Inbox in a bounded window, groups messages by thread, ranks them by sender importance and urgency, suggests reply, delegate, read later or no action, and saves approved reply drafts in the executive's voice. Use when asked to triage my inbox, clear the backlog, find what I must answer, catch up after travel, or sort mail for an executive the user supports.",
      inputs: [
        "Whose mailbox: the user's own, or an executive's mailbox the user has delegate access to.",
        "Window (for example, unread since Monday, or the last 3 days).",
        "Key senders and topics to rank higher. Default: manager, direct reports, board, top customers and anyone the executive replies to often.",
        "Delegates for common topics (for example, finance questions go to the CFO's chief of staff).",
      ],
      workiqValue:
        "Triage needs more than the message. Work IQ knows who the sender is, how often the executive works with them, and whether a thread was already handled in a meeting or by a delegate, so fewer items need the executive.",
      workiq: [
        { tool: "ask", use: "Rank unread Inbox mail by what needs the executive, and say what each sender is asking for.", example: "Which unread emails in my Inbox since Monday need a reply or decision from me? Rank by sender importance and urgency." },
        { tool: "retrieve", use: "Pull grounding passages for ranking and summaries, scoped with capabilities Email.", example: "capabilities [Email]: the Contoso pricing escalation thread and what they need from me" },
        { tool: "fetch", use: "List unread Inbox messages in an offset time window, newest first, capped at 100.", example: "/me/mailFolders/inbox/messages?$filter=isRead eq false and receivedDateTime ge 2026-11-30T00:00:00-08:00&$top=100&$orderby=receivedDateTime desc&$select=subject,from,importance,conversationId,receivedDateTime" },
        { tool: "fetch", use: "For an EA or chief of staff, read the executive's Inbox through delegate access. If access is denied, say so and stop.", example: "/users/{exec}/mailFolders/inbox/messages?$filter=isRead eq false and receivedDateTime ge 2026-11-30T00:00:00-08:00&$top=100&$orderby=receivedDateTime desc" },
        { tool: "fetch", use: "Read one specific thread in full by its conversation ID.", example: "/me/messages?$filter=conversationId eq '{conversationId}'&$top=50" },
        { tool: "ask", use: "Check whether an item was already handled elsewhere.", example: "Has anyone already answered Fabrikam's question about the delivery date, in mail or Teams?" },
        { tool: "do_action", use: "Save an approved reply as a threaded draft in the mailbox that received the message: /me for your own mail, /users/{exec} for a delegated mailbox.", example: "/users/{exec}/messages/{id}/createReply (or /me/messages/{id}/createReply for your own mailbox)", approval: true, effect: "saves-mail-draft" },
        { tool: "create_entity", use: "Save an approved delegation note as a new draft to the delegate.", example: "/me/messages with toRecipients the CFO's chief of staff, subject 'Over to you: Northwind invoice query'", approval: true, effect: "saves-mail-draft" },
      ],
      steps: [
        "Confirm whose mailbox to read and state it at the top of the output. For another executive, use /users/{exec}/... and report clearly if access is denied.",
        "Ask Work IQ to rank unread Inbox mail in the window. Use fetch on the Inbox folder only, with an offset start time and $top=100. If a page comes back full, split the window by day and report any range not read.",
        "Collapse messages into threads by conversation ID. Fetch a whole thread only when the ranking needs it.",
        "Score each thread on sender importance, explicit asks, deadlines and age.",
        "Check Work IQ for whether the thread was already handled in a meeting, chat or by a delegate.",
        "Assign an action: Reply, Delegate, Decide, Read later or No action. Give a one-line reason.",
        "Write replies in the executive's tone, learned from their recent sent mail, and delegation notes that hand over context.",
        "Ask: 'Save these N replies as drafts in [whose] Drafts folder? Nothing is sent.' Save only the ones the user approves.",
      ],
      output: [
        "Mailbox read, window and coverage: messages read and any range not covered.",
        "Triage summary: threads reviewed, counts by action.",
        "Reply and Decide list: sender, subject, the ask, deadline, draft link or text.",
        "Delegate list: thread, suggested delegate, handoff note.",
        "Read later and No action lists, one line each.",
      ],
      guardrails: [
        "Do not move, flag, archive or mark messages read. Triage is a recommendation.",
        "Write drafts in the executive's voice but never commit them to new positions, numbers or dates they have not stated.",
        "Keep HR, legal and board threads out of delegation suggestions unless the user names the delegate.",
      ],
      examples: [
        "Triage my inbox since Monday and draft the replies I need to send.",
        "I'm back from a week of travel. What do I actually need to answer?",
        "Sort the CEO's unread mail and tell me what I can handle for her.",
      ],
      related: ["exec-command-center", "exec-ooo-handoff", "exec-commitment-tracker"],
    },
    {
      name: "board-meeting-prep",
      scenario: "Board prep",
      title: "Board meeting prep",
      summary: "Assembles the board pre-read, tracks open actions from the last meeting, and prepares talking points and likely questions.",
      description:
        "Prepares an executive, chief of staff or company secretary's office for a board or board-committee meeting. Uses Work IQ to find the agenda, prior minutes and open actions, draft papers from each owner, recent board-member correspondence and the metrics behind each paper, then builds a readiness tracker, talking points and likely questions. Use when asked to prepare for the board, assemble the board pack, check board paper status, or anticipate questions from directors.",
      inputs: [
        "Meeting: board or committee, date and agenda (Work IQ can find it).",
        "Paper owners and the submission deadline.",
        "The executive's role in the meeting (presenter, sponsor, observer).",
      ],
      workiqValue:
        "Board packs come together from many owners over weeks. Work IQ finds each draft, the last minutes and what directors have asked by email, so the executive sees gaps and likely questions before the pack is locked.",
      workiq: [
        { tool: "retrieve", use: "Find the agenda, last minutes, action log and draft papers, scoped with capabilities OneDriveAndSharePoint.", example: "capabilities [OneDriveAndSharePoint]: December board agenda, September board minutes and action log" },
        { tool: "ask", use: "Find questions and concerns directors raised since the last meeting.", example: "What have board members asked or raised by email since the September meeting?" },
        { tool: "ask", use: "Check paper status with owners.", example: "Status of the FY27 plan paper and the cyber risk paper for the December board" },
        { tool: "ask", use: "Read draft papers by passing them in fileUrls, to check numbers and messages are consistent.", example: "fileUrls [FY27 plan paper, cyber risk paper]: list every revenue, headcount and capex figure in each paper with its page" },
        { tool: "create_entity", use: "Save an approved reminder to a late paper owner as a mail draft.", example: "/me/messages to the FY27 plan paper owner, subject 'Board paper due Friday'", approval: true, effect: "saves-mail-draft" },
      ],
      steps: [
        "Build the agenda tracker: item, owner, paper due, paper status, presenter.",
        "List open actions from the last minutes and find evidence of closure for each.",
        "Read the draft papers with ask and fileUrls. Flag numbers that differ between papers and messages that conflict.",
        "Collect directors' recent questions and concerns and map them to agenda items.",
        "Draft talking points for the executive's items and a list of likely questions with suggested answers and sources.",
        "Write reminders to late paper owners. Ask: 'Save these reminders in your Drafts? Nothing is sent.'",
      ],
      output: [
        "Readiness summary: papers in, late and missing; open actions.",
        "Agenda tracker table.",
        "Action log from the last meeting with closure evidence.",
        "Consistency issues across papers.",
        "Talking points and likely questions with suggested answers.",
      ],
      guardrails: [
        "Board material is confidential. Keep outputs to the user and do not suggest sharing beyond the board secretary and named paper owners.",
        "Do not draft or alter minutes. Minutes are the company secretary's record.",
        "Flag anything that may be inside information or legally privileged for the general counsel.",
      ],
      examples: [
        "Get me ready for the 12 December board meeting.",
        "Which board papers are still missing and who owns them?",
        "What questions will the audit committee ask about the restatement?",
      ],
      related: ["exec-decision-brief", "exec-memo-and-deck", "exec-performance-exceptions"],
    },
    {
      name: "cross-org-leadership-brief",
      scenario: "Cross-org leadership briefs",
      title: "Cross-org leadership brief",
      summary: "Summarises what is happening across several organisations: progress, risks, dependencies and asks of leadership.",
      description:
        "Produces a leadership brief for an executive, chief of staff or business manager that spans several teams or business units. Uses Work IQ to read status reports, leadership channel discussion, meeting recaps and escalations across Microsoft 365, then highlights progress, risks, cross-team dependencies and asks of the leadership team. Use when asked for a cross-org update, an LT brief, what is happening across my organisations, where teams are blocked on each other, or a status roll-up for a leadership meeting.",
      inputs: [
        "Organisations or programmes in scope, and their leaders.",
        "Window. Default: the last 2 weeks.",
        "Audience (the executive, the leadership team, the CEO staff meeting).",
      ],
      workiqValue:
        "Each org reports in its own format and channel. Work IQ reads status decks, Teams posts and meeting recaps together and finds where one team's slip is another team's blocker, which no single report shows.",
      workiq: [
        { tool: "retrieve", use: "Find each org's latest status report, scorecard or business review deck.", example: "Latest monthly business review decks from Cloud, Devices and Services orgs" },
        { tool: "ask", use: "Find risks, slips and escalations raised by each org.", example: "Risks or delays raised by the Devices leadership team in the last two weeks, with sources" },
        { tool: "ask", use: "Find dependencies and conflicts between orgs.", example: "Where are Cloud and Services waiting on each other? Check meeting recaps and leadership channels." },
        { tool: "retrieve", use: "Read leadership channel posts the brief relies on, scoped with capabilities TeamsMessages.", example: "capabilities [TeamsMessages]: posts in the Devices leadership channel in the last two weeks about risks, slips or asks" },
      ],
      steps: [
        "Confirm the orgs, window and audience.",
        "Collect the latest status material per org and note its date. Flag orgs with nothing recent.",
        "Read leadership channel discussion through retrieve or ask, not channel paths. Say which channels were covered.",
        "Extract progress, risks, decisions and asks per org with citations.",
        "Map cross-org dependencies and mark the ones at risk.",
        "Write the brief: headline, per-org summary, cross-org issues and asks of leadership.",
      ],
      output: [
        "Headline: the three things leadership needs to know.",
        "Per-org table: status (Green, Amber, Red), progress, top risk, ask, source date.",
        "Cross-org dependencies and conflicts with owners.",
        "Asks of leadership and suggested decisions.",
      ],
      guardrails: [
        "Use the org's own Red, Amber or Green rating where one exists. If you assess a different rating, show both and why.",
        "Report people and team issues at team level. Do not single out individuals' performance in a broad brief.",
      ],
      examples: [
        "Brief me on what's happening across my four orgs this fortnight.",
        "Where are teams blocked on each other right now?",
        "Prepare the roll-up for Monday's leadership team meeting.",
      ],
      related: ["exec-weekly-synthesis", "exec-performance-exceptions", "exec-decision-brief"],
    },
    {
      name: "exec-weekly-synthesis",
      scenario: "Weekly synthesis and prep",
      title: "Weekly synthesis and prep",
      summary: "Looks back at what happened this week and forward at what next week needs, with prep for each key meeting.",
      description:
        "Writes a weekly synthesis for an executive or their chief of staff: what was decided, what moved, what slipped and what was promised this week, plus the prep needed for next week's key meetings and deadlines. Uses Work IQ to read the week's meetings, recaps, mail, Teams and files. Use when asked for a weekly wrap-up, a Friday summary, a week-ahead prep, what happened this week, or what I need to get ready for next week.",
      inputs: [
        "Week to review and week to prepare. Default: this week and next week.",
        "Priorities or initiatives to organise the synthesis around.",
        "Format: personal notes, or a note the executive sends to their team.",
      ],
      workiqValue:
        "A week of meetings leaves decisions and promises scattered across recaps and threads. Work IQ pulls them together and links next week's meetings to the material they need, so prep starts from what actually happened.",
      workiq: [
        { tool: "fetch", use: "Read this week's and next week's calendar with an offset time window, capped at 100 events.", example: "/me/calendarView?startDateTime=2026-11-30T00:00:00-08:00&endDateTime=2026-12-12T00:00:00-08:00&$top=100&$select=subject,start,end,organizer,attendees" },
        { tool: "ask", use: "Summarise decisions, actions and open questions from this week's meetings.", example: "Decisions and action items from my meetings this week, with meeting names and dates" },
        { tool: "ask", use: "Find what moved or slipped on the executive's priorities.", example: "Progress or delays on the FY27 planning and the Northwind acquisition this week" },
        { tool: "retrieve", use: "Find pre-reads and prior material for next week's key meetings, scoped with capabilities Meetings and OneDriveAndSharePoint.", example: "capabilities [Meetings, OneDriveAndSharePoint]: material for next Tuesday's operating review" },
        { tool: "create_entity", use: "Save the approved team note as a mail draft to the executive's team.", example: "/me/messages to the leadership team, subject 'Week of 30 November: what moved'", approval: true, effect: "saves-mail-draft" },
      ],
      steps: [
        "Read the calendar for both weeks with offset times and $top=100. If the page is full, read one week at a time and report any range not read.",
        "Select the meetings that matter (by attendees, length and topic).",
        "Ask Work IQ for decisions, actions and open questions from this week's meetings and key threads.",
        "Summarise progress and slips per priority, with sources.",
        "For each key meeting next week, note the purpose, what the executive must bring or decide, and the pre-read.",
        "List deadlines and commitments falling due next week.",
        "Offer an optional team-facing version that leaves out confidential items. Ask: 'Save this note in your Drafts? Nothing is sent.'",
      ],
      output: [
        "This week in five bullets.",
        "Decisions made and actions owed, with owner and source.",
        "Progress and slips by priority.",
        "Next week: key meetings with prep needed, and deadlines.",
        "Optional team note (draft).",
      ],
      guardrails: [
        "The team-facing version must leave out board, HR, legal and M&A items unless the user asks to include them.",
      ],
      examples: [
        "Give me my Friday wrap-up and what I need to prep for next week.",
        "What did we decide this week on FY27 planning?",
        "Draft my weekly note to the leadership team.",
      ],
      related: ["exec-command-center", "cross-org-leadership-brief", "exec-commitment-tracker"],
    },
    {
      name: "exec-topic-briefing",
      scenario: "Topic and relationship briefings",
      title: "Topic and relationship briefing",
      summary: "Briefs the executive on a topic, account or person: history, current state, open issues and who is involved.",
      description:
        "Builds a briefing for an executive on a topic, customer, partner or person before a meeting, call or trip. Uses Work IQ to find the history of the relationship, recent mail and meetings, open issues, commitments and the internal people who know most, from Microsoft 365 and connected CRM data where available. Use when a leader or their chief of staff asks to brief me on a person or company, prepare for a meeting with someone, catch me up on a topic, or tell me our history with an account.",
      inputs: [
        "The topic, organisation or person, and the occasion (meeting, call, dinner, visit).",
        "Window. Default: the last 6 months, plus key earlier events.",
        "What the executive wants from the interaction, if known.",
      ],
      workiqValue:
        "Relationship history sits in other people's meetings and threads as well as the executive's own. Work IQ finds the last interactions, the promises made and the colleagues who own the relationship, so the executive does not walk in cold.",
      workiq: [
        { tool: "ask", use: "Summarise the relationship history and recent interactions.", example: "Summarise our relationship with Fabrikam in the last 6 months: meetings, escalations, commitments" },
        { tool: "ask", use: "Find who internally knows the topic or person best.", example: "Who at our company works most with Fabrikam's CIO?" },
        { tool: "retrieve", use: "Find account plans, contracts, prior briefings and decks, scoped with capabilities OneDriveAndSharePoint.", example: "capabilities [OneDriveAndSharePoint]: Fabrikam account plan and last executive briefing" },
        { tool: "retrieve", use: "Read account records from a connected CRM with capabilities GraphConnectors and strategy copilot. If no connector exists, say so.", example: "capabilities [GraphConnectors], strategy copilot: Fabrikam open opportunities, renewals and support escalations" },
        { tool: "fetch", use: "Read an internal person's work profile.", example: "/users/{id}?$select=displayName,jobTitle,department,officeLocation" },
        { tool: "retrieve", use: "Find the executive's past meetings with the person or organisation, scoped with capabilities Meetings.", example: "capabilities [Meetings]: my meetings with Fabrikam attendees since June" },
      ],
      steps: [
        "Confirm the subject and the occasion.",
        "Ask Work IQ for the history: key events, decisions, escalations and commitments, with dates.",
        "Summarise the current state and the open issues on both sides.",
        "List the internal people involved and what each knows. Suggest who to call before the meeting.",
        "Write talking points, things to avoid, and asks the executive could make.",
      ],
      output: [
        "One-paragraph briefing.",
        "Timeline of key interactions with sources.",
        "Open issues and commitments on both sides.",
        "Internal contacts and what they know.",
        "Talking points, sensitivities and suggested asks.",
      ],
      guardrails: [
        "Brief on professional context only. Do not compile personal details about external people beyond their role and work interactions.",
        "If the briefing touches an active legal dispute or negotiation, flag it and suggest checking with the deal or legal lead.",
      ],
      examples: [
        "Brief me before my dinner with Fabrikam's CEO on Thursday.",
        "Catch me up on everything about the data centre expansion in Ireland.",
        "What's our history with Contoso's new CIO?",
      ],
      notFor:
        "a seller's prep for a customer sales call or deal meeting; use `customer-call-prep` (Work IQ Sales). For a weekly digest across a seller's accounts, use `weekly-account-intelligence`.",
      related: ["exec-one-on-one-prep", "exec-command-center"],
    },
    {
      name: "exec-performance-exceptions",
      scenario: "Performance and exception analytics",
      title: "Performance and exception analytics",
      summary: "Finds the metrics that are off plan, explains why using the discussion behind them, and names who owns the fix.",
      description:
        "Reviews business performance against plan for an executive or business manager and surfaces the exceptions: KPIs off target, trends turning, forecasts missed. Uses Work IQ to find the scorecards and the explanations given in mail, Teams and business reviews in Microsoft 365, plus connected business data where available. Use when a leader asks what is off track, why a metric moved, for an exception report, a KPI review or what to ask in the next business review.",
      inputs: [
        "Scorecard or KPI set and the plan or target to compare against (file link or Work IQ can find it).",
        "Period and comparison (week, month, quarter; versus plan, forecast or prior year).",
        "Exception threshold. Default: 5% off plan or a change in trend for two periods.",
      ],
      workiqValue:
        "Dashboards show that a number moved; the reason is in a business review recap or an escalation thread. Work IQ attaches those explanations and owners to each exception so the executive asks the right question.",
      workiq: [
        { tool: "retrieve", use: "Find the scorecard, KPI workbook and plan, scoped with capabilities OneDriveAndSharePoint.", example: "capabilities [OneDriveAndSharePoint]: November operating scorecard and FY27 plan targets" },
        { tool: "retrieve", use: "Read connected business data such as sales, support or finance records with capabilities GraphConnectors and strategy copilot.", example: "capabilities [GraphConnectors], strategy copilot: November bookings by region versus plan" },
        { tool: "search_paths", use: "If a specific connector record set is needed, find its path, then inspect it with get_schema and read it with call_function.", example: "connector paths for pipeline or revenue data" },
        { tool: "ask", use: "Find the explanations and actions discussed for each exception.", example: "Why did EMEA bookings miss plan in November? Cite business reviews and emails." },
        { tool: "ask", use: "Read the scorecard workbook by passing it in fileUrls and list each KPI with actual and target.", example: "fileUrls [November operating scorecard]: each KPI with actual, target and prior period" },
      ],
      steps: [
        "Load the KPIs and the comparison from the scorecard (ask with fileUrls) and apply the threshold.",
        "Add connected business data if a connector exists. If none exists, say so and work from the scorecard only.",
        "List exceptions with size, direction and how many periods they have persisted.",
        "For each exception, ask Work IQ for the explanation, the owner and any recovery plan.",
        "Classify each: explained with a plan, explained without a plan, or unexplained.",
        "Suggest the questions the executive should ask each owner.",
      ],
      output: [
        "Exceptions summary: count, biggest misses, biggest beats.",
        "Exceptions table: KPI, actual, target, variance, trend, explanation, owner, source.",
        "Unexplained or unowned exceptions.",
        "Questions for the next business review.",
      ],
      guardrails: [
        "Figures come from the scorecard or a cited source. Never estimate a metric that is not in the data.",
        "Do not rank or judge individual people's performance. Report on metrics and owners of plans.",
      ],
      examples: [
        "What's off track this month and why?",
        "Give me the exceptions from the Q3 scorecard over 5%.",
        "What should I ask in Tuesday's business review?",
      ],
      notFor:
        "finance close variance commentary for the controller or FP&A team; use `close-variance-pack` (Work IQ Finance). For a support operations review, use `service-operations-review` (Work IQ Service).",
      related: ["cross-org-leadership-brief", "board-meeting-prep", "exec-decision-brief"],
    },
    {
      name: "exec-decision-brief",
      scenario: "Cited decision briefs",
      title: "Cited decision brief",
      summary: "Frames a decision with options, evidence, trade-offs and a recommendation, every claim linked to its source.",
      description:
        "Writes a decision brief for an executive or the chief of staff preparing it: the question, background, options, evidence, risks, stakeholder positions and a recommendation, with every claim cited to mail, meetings, files or connected data in Microsoft 365 through Work IQ. Use when asked to frame a decision, write a decision memo, compare options, summarise the arguments for and against, or prepare a recommendation for the leadership team.",
      inputs: [
        "The decision to be made and the deadline.",
        "Options already on the table, if any.",
        "Decision criteria and weights. Default: impact, cost, risk, time to value and strategic fit.",
      ],
      workiqValue:
        "The evidence for a decision is spread across analyses, meeting debates and stakeholder emails. Work IQ gathers it with citations and shows who supports which option, so the brief is traceable and fair.",
      workiq: [
        { tool: "retrieve", use: "Find analyses, business cases and prior decisions on the topic, scoped with capabilities OneDriveAndSharePoint.", example: "capabilities [OneDriveAndSharePoint]: business case and analysis for consolidating the EMEA support centres" },
        { tool: "ask", use: "Summarise the arguments and stakeholder positions from meetings and mail.", example: "Who has argued for and against consolidating EMEA support centres, and why? Cite sources." },
        { tool: "ask", use: "Check for earlier related decisions that constrain the options.", example: "Previous leadership decisions about EMEA support locations" },
        { tool: "ask", use: "Read the key analysis file by passing it in fileUrls, to quote figures accurately.", example: "fileUrls [EMEA support cost model]: annual cost, headcount and one-off costs for each option" },
      ],
      steps: [
        "State the decision as a single question, with the deadline and decision owner.",
        "Gather evidence and earlier decisions. Note the date and author of each source.",
        "Define the options, including do nothing. Score each against the criteria with cited evidence.",
        "Summarise stakeholder positions fairly, including dissent.",
        "Give a recommendation, the main risks and what would change the recommendation.",
      ],
      output: [
        "Decision question, deadline and owner.",
        "Recommendation and the two or three reasons for it.",
        "Options table: option, benefits, costs, risks, score, sources.",
        "Stakeholder positions.",
        "Risks, mitigations and reversibility.",
      ],
      guardrails: [
        "Present the strongest version of each option. Do not slant evidence toward the recommendation.",
        "Label figures as from source or as estimates. Show the formula for any estimate.",
      ],
      examples: [
        "Write a decision brief on consolidating the two EMEA support centres.",
        "Should we delay the launch to January? Give me the options with evidence.",
        "Summarise the arguments for and against moving to a single ERP.",
      ],
      related: ["exec-memo-and-deck", "board-meeting-prep", "exec-performance-exceptions"],
    },
    {
      name: "exec-memo-and-deck",
      scenario: "Delegated memo and deck",
      title: "Delegated memo and deck",
      summary: "Turns an executive's brief into a draft memo and a slide outline grounded in the source material.",
      description:
        "Drafts a memo and a matching slide outline from a short executive brief, as a chief of staff, business manager or speechwriter would for their leader. Uses Work IQ to collect the source material, numbers and prior messaging from Microsoft 365 and matches the executive's voice and house templates. Returns both in Markdown, ready for the host's Word or PowerPoint tools. Use when asked to write a memo, draft an all-staff note, turn this into slides, build a deck for a meeting, or produce a memo and deck from a few bullet points.",
      inputs: [
        "The brief: purpose, audience, key messages and any must-include points.",
        "Format and length (for example, a one-page memo and a 6-slide deck).",
        "Source material or topics to draw from, and a house template if one exists.",
      ],
      workiqValue:
        "A delegated memo must sound like the executive and use the agreed numbers. Work IQ finds the executive's past memos, the latest figures and the approved messaging, so the draft needs fewer rounds.",
      workiq: [
        { tool: "retrieve", use: "Find source documents, latest figures and approved messaging, scoped with capabilities OneDriveAndSharePoint.", example: "capabilities [OneDriveAndSharePoint]: approved FY27 strategy messaging and latest headcount figures" },
        { tool: "ask", use: "Learn the executive's voice and structure from their recent memos and posts.", example: "My last three all-staff memos and how I usually structure them" },
        { tool: "retrieve", use: "Find the house slide template and a recent deck to match.", example: "capabilities [OneDriveAndSharePoint]: corporate PowerPoint template and last quarter's leadership deck" },
        { tool: "ask", use: "Read a reference deck or memo by passing it in fileUrls, to match its structure and numbers.", example: "fileUrls [Q3 leadership deck]: slide titles, key message per slide and every figure used" },
        { tool: "create_entity", use: "Optionally save the memo text as a mail draft to the executive for review.", example: "/me/messages to the executive, subject 'For review: FY27 priorities memo', memo text as the body", approval: true, effect: "saves-mail-draft" },
      ],
      steps: [
        "Restate the purpose, audience and key messages. Confirm length and format.",
        "Gather facts and figures with Work IQ. Note the source of each one.",
        "Draft the memo in the executive's voice: headline, context, the message, what it means for the reader, next steps.",
        "Build the slide outline: title, one message per slide, supporting points, suggested visual and speaker notes.",
        "Check memo and deck use the same numbers and messages.",
        "Return both in Markdown. If the host has Word or PowerPoint tools, suggest using them to build the files from this text. Work IQ does not write Office file content.",
        "If useful, ask: 'Save the memo text in your Drafts addressed to the executive for review? Nothing is sent.'",
      ],
      output: [
        "Memo draft.",
        "Slide outline: slide number, title, key message, bullets, visual, speaker notes, source.",
        "Fact list: every figure used with its source.",
        "Open points for the executive to confirm.",
      ],
      guardrails: [
        "Mark the memo and deck as drafts for the executive. Do not present them as approved positions.",
        "Use only figures that are already approved or cited. Flag any number that differs between sources.",
      ],
      examples: [
        "Turn these five bullets into an all-staff memo and a 6-slide deck.",
        "Draft the memo announcing the new operating rhythm, in my voice.",
        "Build the deck outline for the Q3 business review from the memo I sent last week.",
      ],
      notFor:
        "a customer-specific sales pitch or deck; use `customer-ready-pitch` (Work IQ Sales).",
      related: ["exec-decision-brief", "board-meeting-prep", "exec-weekly-synthesis"],
    },
    {
      name: "exec-ooo-handoff",
      scenario: "Out-of-office handoffs",
      title: "Out-of-office handoff",
      summary: "Prepares an executive's time away: handoff notes for delegates, meeting coverage, automatic replies and a return catch-up.",
      description:
        "Plans an executive's out-of-office period, for the executive or the assistant or chief of staff covering for them. Uses Work IQ to find open threads, pending decisions and meetings during the absence, then writes handoff notes for each delegate, suggests meeting coverage, prepares automatic replies and, on return, builds a catch-up of what happened. Use when asked to prepare for my leave, set up out of office, hand off while I'm away, who covers my meetings, or catch me up after vacation.",
      inputs: [
        "Dates away and the level of availability (none, emergencies only, daily check-in).",
        "Delegates by topic, or let Work IQ suggest them from who works on each thread.",
        "Internal and external automatic reply wording preferences.",
      ],
      workiqValue:
        "A good handoff carries context, not just a forwarding address. Work IQ finds every live thread, decision and meeting in the absence window and the person closest to each one, so delegates get the background they need.",
      workiq: [
        { tool: "fetch", use: "Read meetings in the absence window with offset times, capped at 100 events.", example: "/me/calendarView?startDateTime=2026-12-21T00:00:00-08:00&endDateTime=2027-01-04T00:00:00-08:00&$top=100&$select=subject,start,end,organizer,attendees,isOrganizer" },
        { tool: "ask", use: "Find open threads, pending decisions and deadlines in the window.", example: "Threads waiting on me and deadlines between 21 December and 4 January" },
        { tool: "ask", use: "Suggest the best delegate for each item.", example: "Who else is most involved in the Northwind renewal thread?" },
        { tool: "update_entity", use: "Turn on automatic replies in mailbox settings for the absence window, only after approval.", example: "/me/mailboxSettings automaticRepliesSetting: status scheduled, scheduledStartDateTime 2026-12-21T00:00:00 and scheduledEndDateTime 2027-01-04T00:00:00 in the user's time zone, internal and external messages", approval: true, effect: "changes-setting" },
        { tool: "create_entity", use: "Save each approved handoff note as a mail draft to its delegate.", example: "/me/messages to the COO, subject 'Handoff while I'm out: Northwind renewal'", approval: true, effect: "saves-mail-draft" },
        { tool: "create_entity", use: "Block the absence on the executive's calendar as a private out-of-office hold without attendees.", example: "/me/events subject 'Out of office', showAs oof, isAllDay, 21 December to 4 January, no attendees", approval: true, effect: "creates-private-item" },
      ],
      steps: [
        "Confirm dates, availability level and delegates.",
        "List meetings in the window with offset times and $top=100. If the page is full, read one week at a time and report any range not read.",
        "Suggest decline, delegate or move for each meeting, with a reason. Do not change meetings with others; give the user the wording instead.",
        "List open threads, decisions and deadlines. Assign each a delegate and write a short context note.",
        "Write internal and external automatic replies. Keep the external one free of travel details.",
        "Ask separately for each write: 'Turn on these automatic replies from 21 December to 4 January? This changes your mailbox setting.', 'Save these handoff notes in your Drafts? Nothing is sent.' and 'Add a private out-of-office block with no attendees?' Act only on approved items.",
        "On return, if asked, summarise what happened on each handed-off item and what still needs the executive.",
      ],
      output: [
        "Handoff plan summary: dates, delegates, items covered.",
        "Meetings table: meeting, date, suggested action, delegate.",
        "Handoff notes by delegate.",
        "Automatic reply drafts (internal and external).",
        "Return catch-up (when requested).",
      ],
      guardrails: [
        "Never put the executive's location, travel plans or reason for absence in automatic replies or external notes.",
        "Do not delegate board, HR or legal matters unless the user names the delegate for them.",
      ],
      examples: [
        "I'm off from 21 December to 4 January. Set up my handoff.",
        "Who should cover my meetings while I'm on leave?",
        "I'm back. Catch me up on what happened with everything I handed off.",
      ],
      related: ["exec-inbox-triage", "exec-commitment-tracker"],
    },
    {
      name: "exec-commitment-tracker",
      title: "Commitment tracker",
      summary: "Lists what the executive has promised others and what others owe the executive, from mail, chats and meetings.",
      description:
        "Tracks commitments in both directions for an executive or their chief of staff: what the executive promised to do and what others promised them. Uses Work IQ to find commitments in sent mail, Teams chats and meeting recaps in Microsoft 365, checks for evidence of completion and prepares nudges. Use when asked what did I promise, what am I waiting on, what's overdue, who owes me what, or to follow up on actions from recent meetings.",
      inputs: [
        "Window. Default: the last 30 days.",
        "Direction: my commitments, owed to me, or both.",
        "People or topics to focus on, if any.",
      ],
      workiqValue:
        "Commitments are made in passing: a line in an email, a promise in a meeting. Work IQ finds them across mail, chats and meeting recaps and checks whether they were met, so nothing relies on memory.",
      workiq: [
        { tool: "ask", use: "Find commitments the executive made.", example: "What did I commit to do in emails, chats or meetings in the last 30 days? Include who and when." },
        { tool: "ask", use: "Find commitments others made to the executive.", example: "What have people promised to send or do for me in the last 30 days?" },
        { tool: "ask", use: "Check for evidence a commitment was met.", example: "Did Priya send the revised pricing model she promised on 14 November?" },
        { tool: "do_action", use: "Save an approved nudge as a threaded reply draft on the original message.", example: "/me/messages/{id}/createReply", approval: true, effect: "saves-mail-draft" },
        { tool: "create_entity", use: "Save an approved nudge as a new mail draft when there is no original message to reply to.", example: "/me/messages to Priya, subject 'Revised pricing model'", approval: true, effect: "saves-mail-draft" },
      ],
      steps: [
        "Ask Work IQ for commitments in the window in the requested direction.",
        "Normalise each: who, what, to whom, due date (stated or implied), source.",
        "Check for evidence of completion and mark each Done, Open, Overdue or Unclear.",
        "Rank open items by due date and importance of the counterpart.",
        "Write nudges for overdue items owed to the executive and replies for overdue items the executive owes.",
        "Ask: 'Save these N nudges in your Drafts? Nothing is sent.' Reply in the original thread where one exists.",
      ],
      output: [
        "Summary: open, overdue and done in each direction.",
        "I owe: item, to whom, due, status, source.",
        "Owed to me: item, from whom, due, status, source.",
        "Draft nudges and replies (unsent).",
      ],
      guardrails: [
        "A commitment needs a cited source. Do not turn vague intentions into commitments; mark them Unclear.",
        "Keep nudges polite and factual. Do not escalate to someone's manager unless the user asks.",
      ],
      examples: [
        "What have I promised people this month that I haven't done?",
        "Who owes me what from last week's meetings?",
        "Draft follow-ups for everything overdue to me.",
      ],
      notFor:
        "contractual obligations, renewals and notice dates; use `obligations-deadline-tracker` (Work IQ Legal).",
      related: ["exec-meeting-debrief", "exec-weekly-synthesis", "exec-command-center"],
    },
    {
      name: "exec-one-on-one-prep",
      title: "One-on-one prep",
      summary: "Prepares the executive for a one-on-one with a direct report, peer or manager: open items, recent work and topics to raise.",
      description:
        "Prepares an executive or senior leader for a one-on-one meeting. Uses Work IQ to find the notes and actions from previous one-on-ones, recent work and wins, escalations, open commitments both ways and topics the other person has raised in mail and Teams in Microsoft 365. Use when asked to prep my one-on-one, what should I discuss with my direct report, catch me up before meeting my manager, or build a 1:1 agenda.",
      inputs: [
        "The person and the meeting date (Work IQ can find it on the calendar).",
        "Relationship: direct report, peer, manager or skip level.",
        "Topics the executive already wants to raise.",
      ],
      workiqValue:
        "Good one-on-ones pick up where the last one ended. Work IQ finds the last notes, what the person has shipped or escalated since, and anything they asked the executive for, so the meeting is about what matters now.",
      workiq: [
        { tool: "fetch", use: "Find the meeting and previous one-on-ones with the person in a bounded, offset time window.", example: "/me/calendarView?startDateTime=2026-09-01T00:00:00-07:00&endDateTime=2026-12-05T00:00:00-08:00&$top=100&$select=subject,start,attendees" },
        { tool: "ask", use: "Summarise notes and actions from previous one-on-ones.", example: "Actions and topics from my last three 1:1s with Priya" },
        { tool: "ask", use: "Find recent work, wins, escalations and asks from the person.", example: "What has Priya shipped, escalated or asked me for in the last two weeks?" },
      ],
      steps: [
        "Find the meeting and the last few one-on-ones with the person. Read the calendar with offset times and $top=100, keep the events where the person attends, and say if the window was too full to read in one page.",
        "List open actions from previous one-on-ones and their status.",
        "Summarise the person's recent work, wins and escalations, with sources.",
        "List what each side is waiting on from the other.",
        "Propose an agenda: their topics first, then the executive's, then recognition and development.",
      ],
      output: [
        "Agenda (draft).",
        "Open actions from previous one-on-ones.",
        "Recent work, wins and escalations.",
        "Waiting on each other.",
        "Suggested recognition and questions to ask.",
      ],
      guardrails: [
        "Do not draw conclusions about a person's performance, health or personal life. Report work facts only.",
        "Keep one-on-one prep private to the executive. Do not suggest sharing it.",
        "Exclude HR case material unless the user provides it.",
      ],
      examples: [
        "Prep my 1:1 with Priya tomorrow.",
        "What should I raise with my manager on Friday?",
        "What's still open from my last two 1:1s with the CFO?",
      ],
      related: ["exec-topic-briefing", "exec-commitment-tracker"],
    },
    {
      name: "exec-meeting-debrief",
      title: "Meeting debrief and actions",
      summary: "Turns a meeting's transcript, recap and chat into decisions, owners, deadlines and draft follow-ups.",
      description:
        "Debriefs an internal meeting an executive attended or missed, for the executive or their chief of staff. Uses Work IQ to read the Teams meeting recap, transcript, chat and shared files in Microsoft 365, then extracts decisions, actions with owners and dates, open questions and the follow-up note. Use when asked what happened in a leadership or operating meeting, what did we decide, what are my actions from the meeting, to write the follow-up email, or to catch up on a meeting I missed.",
      inputs: [
        "The meeting: title, date or a link. Default: the executive's most recent meeting.",
        "Who the follow-up goes to (attendees, a wider group, or just the executive).",
      ],
      workiqValue:
        "Transcripts are long and decisions are easy to miss. Work IQ reads the recap, transcript and meeting chat together and links each action to the moment it was agreed, so follow-ups are accurate.",
      workiq: [
        { tool: "fetch", use: "Identify the meeting and its attendees in an offset time window.", example: "/me/calendarView?startDateTime=2026-12-02T00:00:00-08:00&endDateTime=2026-12-03T00:00:00-08:00&$top=100&$select=subject,start,end,organizer,attendees" },
        { tool: "ask", use: "Extract decisions, actions, owners and open questions from the recap and transcript.", example: "Decisions and action items with owners from today's pricing council meeting" },
        { tool: "retrieve", use: "Find files shared in the meeting, scoped with capabilities Meetings and OneDriveAndSharePoint.", example: "capabilities [Meetings, OneDriveAndSharePoint]: files shared in the pricing council meeting on 2 December" },
        { tool: "create_entity", use: "Save the approved follow-up note as a mail draft addressed to the meeting's participants.", example: "/me/messages to the pricing council participants, subject 'Pricing council 2 December: decisions and actions'", approval: true, effect: "saves-mail-draft" },
      ],
      steps: [
        "Identify the meeting and confirm it with the user if more than one matches.",
        "Ask Work IQ for decisions, actions, owners, dates and open questions. Cite the recap or transcript.",
        "Mark actions without a clear owner or date and suggest one.",
        "Highlight what the executive personally owes and any decision that conflicts with an earlier one.",
        "Write the follow-up note. Ask: 'Save this follow-up in your Drafts addressed to the participants? Nothing is sent.'",
      ],
      output: [
        "Meeting summary in three sentences.",
        "Decisions with sources.",
        "Actions: action, owner, due, source.",
        "Open questions and unowned items.",
        "Follow-up draft (unsent).",
      ],
      guardrails: [
        "Quote the transcript only when needed and keep quotes short. Do not attribute statements to people unless the transcript or recap shows it.",
        "If the meeting was confidential or had external attendees, keep the follow-up to the original attendees unless the user widens it.",
      ],
      examples: [
        "What did we decide in this morning's pricing council?",
        "I missed the operations review. Catch me up and list my actions.",
        "Write the follow-up email from the operations review.",
      ],
      notFor:
        "customer-facing seller follow-ups after a sales call or customer meeting; use `sales-meeting-follow-up` (Work IQ Sales).",
      related: ["exec-commitment-tracker", "exec-weekly-synthesis"],
    },
    {
      name: "town-hall-follow-up",
      title: "Town hall follow-up",
      summary: "After an all-hands, collects the questions left unanswered from Q&A, chat and mail, groups them into themes and prepares answers and an FAQ for approval.",
      description:
        "Follows up a town hall or all-hands for an executive, chief of staff or internal communications lead. Uses Work IQ to collect questions left unanswered in the meeting Q&A, transcript and chat, plus questions sent by mail or Teams afterwards, clusters them into themes, finds the approved answer and owner for each, and drafts answers and an FAQ for the executive to approve. Use when asked to follow up the all-hands, answer the town hall questions we did not get to, build an FAQ from the Q&A, or find what employees are still asking.",
      inputs: [
        "The town hall: title and date (Work IQ can find it on the calendar).",
        "Window for follow-up questions. Default: from the start of the event to 5 working days after.",
        "Owners or subject-matter leads by topic, if known. Work IQ can suggest them.",
        "Where the FAQ will go (all-staff email, intranet page, Teams channel) and who signs it off.",
      ],
      workiqValue:
        "Unanswered questions are split across the live Q&A, the meeting chat, the transcript and mail that arrives afterwards. Work IQ reads them together, finds the approved messaging and the right owner for each theme, so the follow-up is complete and consistent with what leadership already said.",
      workiq: [
        { tool: "fetch", use: "Identify the town hall event in an offset time window.", example: "/me/calendarView?startDateTime=2026-12-03T00:00:00-08:00&endDateTime=2026-12-04T00:00:00-08:00&$top=100&$select=subject,start,end,organizer,onlineMeeting" },
        { tool: "ask", use: "List questions asked in the Q&A, transcript and meeting chat, and whether each was answered live.", example: "Questions asked in the 3 December all-hands Q&A, chat and transcript. Mark each answered live or not answered." },
        { tool: "retrieve", use: "Find questions sent by mail or Teams after the event, scoped with capabilities Email and TeamsMessages.", example: "capabilities [Email, TeamsMessages]: questions about the 3 December all-hands, reorg or FY27 priorities sent to me since 3 December" },
        { tool: "fetch", use: "Read Inbox mail in the follow-up window, newest first and capped at 100, to check nothing about the town hall was missed.", example: "/me/mailFolders/inbox/messages?$filter=receivedDateTime ge 2026-12-03T00:00:00-08:00 and receivedDateTime lt 2026-12-10T00:00:00-08:00&$top=100&$orderby=receivedDateTime desc&$select=subject,from,receivedDateTime,conversationId,bodyPreview" },
        { tool: "retrieve", use: "Find the town hall deck, approved messaging and earlier FAQs to ground answers, scoped with capabilities OneDriveAndSharePoint.", example: "capabilities [OneDriveAndSharePoint]: all-hands deck, FY27 priorities messaging and the last all-hands FAQ" },
        { tool: "ask", use: "Find the best owner for each theme.", example: "Who leads the hybrid work policy and the FY27 hiring plan? Cite recent documents or announcements." },
        { tool: "create_entity", use: "Save the approved FAQ as a mail draft to the executive or the comms lead for sign-off.", example: "/me/messages to the internal comms lead, subject 'For sign-off: 3 December all-hands FAQ'", approval: true, effect: "saves-mail-draft" },
      ],
      steps: [
        "Identify the town hall and confirm it with the user if more than one matches.",
        "Ask Work IQ for every question raised in the Q&A, transcript and meeting chat, and whether each was answered live. Say if Q&A content was not available.",
        "Collect follow-up questions from mail and Teams in the window. Read the Inbox with offset times and $top=100. If a page is full, split the window by day and report any range not read.",
        "Remove duplicates and cluster questions into themes. Count how often each theme came up and note the teams asking.",
        "For each theme, find the approved answer in the deck, messaging or earlier FAQs, with sources. Mark themes with no approved answer and suggest the owner who should answer.",
        "Draft answers in the executive's voice and assemble the FAQ: theme, question, answer, owner, source.",
        "Give the user the FAQ text to paste into the all-staff note, intranet page or channel. Ask: 'Save this FAQ in your Drafts addressed to the comms lead for sign-off? Nothing is sent.' Do not post it anywhere.",
      ],
      output: [
        "Summary: questions collected, answered live, still open, and the top themes.",
        "Themes table: theme, number of questions, example question, status (answered, answer drafted, needs owner), owner.",
        "Draft FAQ: question, answer, source.",
        "Questions needing an owner or a leadership decision before they can be answered.",
        "Questions routed elsewhere (HR, legal, individual cases) with the suggested channel.",
      ],
      guardrails: [
        "Do not name the people who asked in the FAQ. Show askers only to the user, and only when the question was not anonymous.",
        "Never invent an answer. If there is no approved source, mark it Needs owner.",
        "Route individual HR cases, legal matters, M&A and unannounced financial results to the right owner instead of answering them.",
        "Answers about future plans, numbers or organisation changes need sign-off from the owner and, where relevant, legal or investor relations.",
      ],
      examples: [
        "Follow up Tuesday's all-hands: what questions did we not get to?",
        "Build an FAQ from the town hall Q&A and the emails I got afterwards.",
        "What are people still asking about the reorg since the all-hands?",
      ],
      notFor:
        "customer or prospect webinars and marketing events; use `webinar-follow-up` (Work IQ Marketing).",
      related: ["exec-meeting-debrief", "exec-memo-and-deck", "exec-commitment-tracker"],
    },
  ],
};
