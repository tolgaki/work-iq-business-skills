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
  skills: [
    {
      name: "exec-command-center",
      scenario: "Executive command center",
      title: "Executive command center",
      summary: "Shows on one page what needs the executive today: decisions, meetings, at-risk items and messages from key people.",
      description:
        "Builds a daily executive command center from Microsoft 365 through Work IQ: today's meetings and what each needs, decisions waiting on the executive, urgent mail and Teams messages from key people, escalations and deadlines this week. Use when an executive, chief of staff or executive assistant asks for a morning brief, a daily dashboard, what needs me today, what's on my plate, or what is at risk this week.",
      inputs: [
        "Whose day: the user's own, or an executive the user supports with delegate access.",
        "Time window. Default: today, with a look-ahead to the end of the week.",
        "Key people and priorities to weight (direct reports, board members, top customers, current initiatives). Work IQ can infer frequent contacts.",
      ],
      workiqValue:
        "An executive's day is spread across calendar, mail, Teams and shared files. Work IQ reads them together, so the brief connects each meeting to the thread, deck or decision behind it instead of listing events.",
      workiq: [
        { tool: "fetch", use: "Read today's and this week's calendar.", example: "/me/calendarView?startDateTime=2026-12-03T00:00&endDateTime=2026-12-05T23:59" },
        { tool: "ask", use: "Find decisions, approvals and replies waiting on the executive.", example: "What decisions or approvals are people waiting on me for? Check mail and Teams from the last 7 days." },
        { tool: "ask", use: "Find escalations and urgent items from key people.", example: "Urgent or escalated messages from my direct reports and the CFO since yesterday" },
        { tool: "retrieve", use: "Find pre-reads and decks attached to today's meetings.", example: "Pre-read for the 10:00 product portfolio review" },
      ],
      steps: [
        "Read the calendar for the window. For each meeting note the purpose, organiser, attendees and any pre-read.",
        "Ask Work IQ for decisions and approvals waiting on the executive, with who asked and when.",
        "Find urgent or escalated messages from key people and summarise each in one line.",
        "Flag at-risk items: conflicts, meetings with no agenda or pre-read, deadlines this week, threads where the executive is blocking others.",
        "Rank everything into Act now, Decide today, Prepare and Can wait.",
        "Offer draft replies or calendar changes for the top items. Do not send or change anything.",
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
        "Triages a high-volume executive inbox and Teams chats through Work IQ. Groups messages by thread and topic, ranks them by sender importance and urgency, suggests reply, delegate, read later or no action, and drafts replies and delegation notes in the executive's voice. Use when asked to triage my inbox, clear the backlog, find what I must answer, catch up after travel, or sort mail for an executive the user supports.",
      inputs: [
        "Mailbox and window (for example, unread since Monday, or the last 3 days).",
        "Key senders and topics to rank higher. Default: manager, direct reports, board, top customers and anyone the executive replies to often.",
        "Delegates for common topics (for example, finance questions go to the CFO's chief of staff).",
      ],
      workiqValue:
        "Triage needs more than the message. Work IQ knows who the sender is, how often the executive works with them, and whether a thread was already handled in a meeting or by a delegate, so fewer items need the executive.",
      workiq: [
        { tool: "fetch", use: "List messages in the window with sender, subject, importance and conversation ID.", example: "/me/messages?$filter=receivedDateTime ge 2026-11-30&$select=subject,from,importance,conversationId,isRead" },
        { tool: "ask", use: "Summarise long threads and say what is being asked of the executive.", example: "Summarise the pricing escalation thread with Contoso and what they need from me" },
        { tool: "ask", use: "Check whether an item was already handled elsewhere.", example: "Has anyone already answered Fabrikam's question about the delivery date, in mail or Teams?" },
        { tool: "create_entity", use: "Save approved replies and delegation notes as drafts in the mailbox.", example: "Draft reply to the Contoso pricing escalation", approval: true },
      ],
      steps: [
        "List messages in the window and collapse them into threads.",
        "Score each thread on sender importance, explicit asks, deadlines and age.",
        "Check Work IQ for whether the thread was already handled in a meeting, chat or by a delegate.",
        "Assign an action: Reply, Delegate, Decide, Read later or No action. Give a one-line reason.",
        "Draft replies in the executive's tone, learned from their recent sent mail, and delegation notes that hand over context.",
        "Offer to save the drafts. Save only the ones the user approves.",
      ],
      output: [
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
        "Prepares an executive for a board or board-committee meeting. Uses Work IQ to find the agenda, prior minutes and open actions, draft papers from each owner, recent board-member correspondence and the metrics behind each paper, then builds a readiness tracker, talking points and likely questions. Use when asked to prepare for the board, assemble the board pack, check board paper status, or anticipate questions from directors.",
      inputs: [
        "Meeting: board or committee, date and agenda (Work IQ can find it).",
        "Paper owners and the submission deadline.",
        "The executive's role in the meeting (presenter, sponsor, observer).",
      ],
      workiqValue:
        "Board packs come together from many owners over weeks. Work IQ finds each draft, the last minutes and what directors have asked by email, so the executive sees gaps and likely questions before the pack is locked.",
      workiq: [
        { tool: "retrieve", use: "Find the agenda, last minutes, action log and draft papers.", example: "December board agenda, September board minutes and action log" },
        { tool: "ask", use: "Find questions and concerns directors raised since the last meeting.", example: "What have board members asked or raised by email since the September meeting?" },
        { tool: "ask", use: "Check paper status with owners.", example: "Status of the FY27 plan paper and the cyber risk paper for the December board" },
        { tool: "fetch_blob", use: "Read draft papers to check consistency of numbers and messages.", example: "Open the FY27 plan board paper draft" },
      ],
      steps: [
        "Build the agenda tracker: item, owner, paper due, paper status, presenter.",
        "List open actions from the last minutes and find evidence of closure for each.",
        "Read the draft papers. Flag numbers that differ between papers and messages that conflict.",
        "Collect directors' recent questions and concerns and map them to agenda items.",
        "Draft talking points for the executive's items and a list of likely questions with suggested answers and sources.",
        "Draft reminders to late paper owners (unsent).",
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
        "Produces a leadership brief that spans several teams or business units. Uses Work IQ to read status reports, leadership channel posts, meeting recaps and escalations across Microsoft 365, then highlights progress, risks, cross-team dependencies and asks of the leadership team. Use when asked for a cross-org update, an LT brief, what is happening across my organisations, where teams are blocked on each other, or a status roll-up for a leadership meeting.",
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
        { tool: "fetch", use: "Read leadership channel posts the brief relies on.", example: "/teams/{team-id}/channels/{channel-id}/messages" },
      ],
      steps: [
        "Confirm the orgs, window and audience.",
        "Collect the latest status material per org and note its date. Flag orgs with nothing recent.",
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
        "Writes a weekly synthesis for an executive: what was decided, what moved, what slipped and what was promised this week, plus the prep needed for next week's key meetings and deadlines. Uses Work IQ to read the week's meetings, recaps, mail, Teams and files. Use when asked for a weekly wrap-up, a Friday summary, a week-ahead prep, what happened this week, or what I need to get ready for next week.",
      inputs: [
        "Week to review and week to prepare. Default: this week and next week.",
        "Priorities or initiatives to organise the synthesis around.",
        "Format: personal notes, or a note the executive sends to their team.",
      ],
      workiqValue:
        "A week of meetings leaves decisions and promises scattered across recaps and threads. Work IQ pulls them together and links next week's meetings to the material they need, so prep starts from what actually happened.",
      workiq: [
        { tool: "fetch", use: "Read this week's and next week's calendar.", example: "/me/calendarView?startDateTime=2026-11-30&endDateTime=2026-12-11" },
        { tool: "ask", use: "Summarise decisions, actions and open questions from this week's meetings.", example: "Decisions and action items from my meetings this week, with meeting names and dates" },
        { tool: "ask", use: "Find what moved or slipped on the executive's priorities.", example: "Progress or delays on the FY27 planning and the Northwind acquisition this week" },
        { tool: "retrieve", use: "Find pre-reads and prior material for next week's key meetings.", example: "Material for next Tuesday's quarterly business review with Contoso" },
      ],
      steps: [
        "Read the calendar for both weeks and select the meetings that matter (by attendees, length and topic).",
        "Ask Work IQ for decisions, actions and open questions from this week's meetings and key threads.",
        "Summarise progress and slips per priority, with sources.",
        "For each key meeting next week, note the purpose, what the executive must bring or decide, and the pre-read.",
        "List deadlines and commitments falling due next week.",
        "Offer an optional team-facing version that leaves out confidential items.",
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
        "Builds a briefing on a topic, customer, partner or person before a meeting, call or trip. Uses Work IQ to find the history of the relationship, recent mail and meetings, open issues, commitments and the internal people who know most, from Microsoft 365. Use when asked to brief me on a person or company, prepare for a meeting with someone, catch me up on a topic, or tell me our history with an account.",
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
        { tool: "retrieve", use: "Find account plans, contracts, prior briefings and decks.", example: "Fabrikam account plan and last executive briefing" },
        { tool: "fetch", use: "Read the person's profile and the executive's past meetings with them.", example: "/users/{id} and /me/events?$filter=attendees contains the contact" },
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
      related: ["exec-one-on-one-prep", "exec-command-center"],
    },
    {
      name: "exec-performance-exceptions",
      scenario: "Performance and exception analytics",
      title: "Performance and exception analytics",
      summary: "Finds the metrics that are off plan, explains why using the discussion behind them, and names who owns the fix.",
      description:
        "Reviews business performance against plan and surfaces the exceptions: KPIs off target, trends turning, forecasts missed. Uses Work IQ to find the scorecards and the explanations given in mail, Teams and business reviews in Microsoft 365, plus connected business data where available. Use when an executive asks what is off track, why a metric moved, for an exception report, a KPI review or what to ask in the next business review.",
      inputs: [
        "Scorecard or KPI set and the plan or target to compare against (file link or Work IQ can find it).",
        "Period and comparison (week, month, quarter; versus plan, forecast or prior year).",
        "Exception threshold. Default: 5% off plan or a change in trend for two periods.",
      ],
      workiqValue:
        "Dashboards show that a number moved; the reason is in a business review recap or an escalation thread. Work IQ attaches those explanations and owners to each exception so the executive asks the right question.",
      workiq: [
        { tool: "retrieve", use: "Find the scorecard, KPI workbook and plan.", example: "November operating scorecard and FY27 plan targets" },
        { tool: "discover", use: "Check for connected business data such as sales, support or finance sources.", example: "Connected sources with pipeline or revenue data" },
        { tool: "ask", use: "Find the explanations and actions discussed for each exception.", example: "Why did EMEA bookings miss plan in November? Cite business reviews and emails." },
        { tool: "fetch_blob", use: "Read the scorecard workbook.", example: "Open the November operating scorecard" },
      ],
      steps: [
        "Load the KPIs and the comparison and apply the threshold.",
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
      related: ["cross-org-leadership-brief", "board-meeting-prep", "exec-decision-brief"],
    },
    {
      name: "exec-decision-brief",
      scenario: "Cited decision briefs",
      title: "Cited decision brief",
      summary: "Frames a decision with options, evidence, trade-offs and a recommendation, every claim linked to its source.",
      description:
        "Writes a decision brief for an executive: the question, background, options, evidence, risks, stakeholder positions and a recommendation, with every claim cited to mail, meetings, files or connected data in Microsoft 365 through Work IQ. Use when asked to frame a decision, write a decision memo, compare options, summarise the arguments for and against, or prepare a recommendation for the leadership team.",
      inputs: [
        "The decision to be made and the deadline.",
        "Options already on the table, if any.",
        "Decision criteria and weights. Default: impact, cost, risk, time to value and strategic fit.",
      ],
      workiqValue:
        "The evidence for a decision is spread across analyses, meeting debates and stakeholder emails. Work IQ gathers it with citations and shows who supports which option, so the brief is traceable and fair.",
      workiq: [
        { tool: "retrieve", use: "Find analyses, business cases and prior decisions on the topic.", example: "Business case and analysis for consolidating the EMEA support centres" },
        { tool: "ask", use: "Summarise the arguments and stakeholder positions from meetings and mail.", example: "Who has argued for and against consolidating EMEA support centres, and why? Cite sources." },
        { tool: "ask", use: "Check for earlier related decisions that constrain the options.", example: "Previous leadership decisions about EMEA support locations" },
        { tool: "fetch_blob", use: "Read the key analysis file to quote figures accurately.", example: "Open the EMEA support cost model workbook" },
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
        "Drafts a memo and a matching slide deck outline from a short executive brief, as a chief of staff or business manager would. Uses Work IQ to collect the source material, numbers and prior messaging from Microsoft 365 and matches the executive's voice and house templates. Use when asked to write a memo, draft an all-staff note, turn this into slides, build a deck for a meeting, or produce a memo and deck from a few bullet points.",
      inputs: [
        "The brief: purpose, audience, key messages and any must-include points.",
        "Format and length (for example, a one-page memo and a 6-slide deck).",
        "Source material or topics to draw from, and a house template if one exists.",
      ],
      workiqValue:
        "A delegated memo must sound like the executive and use the agreed numbers. Work IQ finds the executive's past memos, the latest figures and the approved messaging, so the draft needs fewer rounds.",
      workiq: [
        { tool: "retrieve", use: "Find source documents, latest figures and approved messaging.", example: "Approved FY27 strategy messaging and latest headcount figures" },
        { tool: "ask", use: "Learn the executive's voice and structure from their recent memos and posts.", example: "My last three all-staff memos and how I usually structure them" },
        { tool: "retrieve", use: "Find the house slide template and a recent deck to match.", example: "Corporate PowerPoint template and last quarter's leadership deck" },
        { tool: "create_entity", use: "Optionally save the memo as a document in the user's OneDrive, only after approval.", example: "Create 'FY27 priorities memo draft.docx'", approval: true },
      ],
      steps: [
        "Restate the purpose, audience and key messages. Confirm length and format.",
        "Gather facts and figures with Work IQ. Note the source of each one.",
        "Draft the memo in the executive's voice: headline, context, the message, what it means for the reader, next steps.",
        "Build the slide outline: title, one message per slide, supporting points, suggested visual and speaker notes.",
        "Check memo and deck use the same numbers and messages.",
        "Output both in Markdown. If the host has Word or PowerPoint tools, offer to create the files after approval.",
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
      related: ["exec-decision-brief", "board-meeting-prep", "exec-weekly-synthesis"],
    },
    {
      name: "exec-ooo-handoff",
      scenario: "Out-of-office handoffs",
      title: "Out-of-office handoff",
      summary: "Prepares an executive's time away: handoff notes for delegates, meeting coverage, automatic replies and a return catch-up.",
      description:
        "Plans an executive's out-of-office period. Uses Work IQ to find open threads, pending decisions and meetings during the absence, then drafts handoff notes for each delegate, suggests meeting coverage, drafts automatic replies and, on return, builds a catch-up of what happened. Use when asked to prepare for my leave, set up out of office, hand off while I'm away, who covers my meetings, or catch me up after vacation.",
      inputs: [
        "Dates away and the level of availability (none, emergencies only, daily check-in).",
        "Delegates by topic, or let Work IQ suggest them from who works on each thread.",
        "Internal and external automatic reply wording preferences.",
      ],
      workiqValue:
        "A good handoff carries context, not just a forwarding address. Work IQ finds every live thread, decision and meeting in the absence window and the person closest to each one, so delegates get the background they need.",
      workiq: [
        { tool: "fetch", use: "Read meetings in the absence window.", example: "/me/calendarView?startDateTime=2026-12-21&endDateTime=2027-01-04" },
        { tool: "ask", use: "Find open threads, pending decisions and deadlines in the window.", example: "Threads waiting on me and deadlines between 21 December and 4 January" },
        { tool: "ask", use: "Suggest the best delegate for each item.", example: "Who else is most involved in the Northwind renewal thread?" },
        { tool: "update_entity", use: "Set automatic replies in mailbox settings, only after approval.", example: "/me/mailboxSettings automaticRepliesSetting for 21 Dec to 4 Jan", approval: true },
        { tool: "create_entity", use: "Save handoff notes as drafts to delegates, only after approval.", example: "Draft handoff note to the COO", approval: true },
      ],
      steps: [
        "Confirm dates, availability level and delegates.",
        "List meetings in the window. Suggest decline, delegate or move for each, with a reason.",
        "List open threads, decisions and deadlines. Assign each a delegate and write a short context note.",
        "Draft internal and external automatic replies. Keep the external one free of travel details.",
        "Offer to set the automatic replies and save the handoff drafts. Act only on approved items.",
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
        "Tracks commitments in both directions: what the executive promised to do and what others promised them. Uses Work IQ to find commitments in sent mail, Teams chats and meeting recaps in Microsoft 365, checks for evidence of completion and drafts nudges. Use when asked what did I promise, what am I waiting on, what's overdue, who owes me what, or to follow up on actions from recent meetings.",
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
        { tool: "create_entity", use: "Save approved nudges as mail drafts.", example: "Draft follow-up to Priya about the pricing model", approval: true },
      ],
      steps: [
        "Ask Work IQ for commitments in the window in the requested direction.",
        "Normalise each: who, what, to whom, due date (stated or implied), source.",
        "Check for evidence of completion and mark each Done, Open, Overdue or Unclear.",
        "Rank open items by due date and importance of the counterpart.",
        "Draft nudges for overdue items owed to the executive and replies for overdue items the executive owes.",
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
      related: ["exec-meeting-debrief", "exec-weekly-synthesis", "exec-command-center"],
    },
    {
      name: "exec-one-on-one-prep",
      title: "One-on-one prep",
      summary: "Prepares the executive for a one-on-one with a direct report, peer or manager: open items, recent work and topics to raise.",
      description:
        "Prepares an executive for a one-on-one meeting. Uses Work IQ to find the notes and actions from previous one-on-ones, recent work and wins, escalations, open commitments both ways and topics the other person has raised in mail and Teams in Microsoft 365. Use when asked to prep my one-on-one, what should I discuss with my direct report, catch me up before meeting my manager, or build a 1:1 agenda.",
      inputs: [
        "The person and the meeting date (Work IQ can find it on the calendar).",
        "Relationship: direct report, peer, manager or skip level.",
        "Topics the executive already wants to raise.",
      ],
      workiqValue:
        "Good one-on-ones pick up where the last one ended. Work IQ finds the last notes, what the person has shipped or escalated since, and anything they asked the executive for, so the meeting is about what matters now.",
      workiq: [
        { tool: "fetch", use: "Find the meeting and previous one-on-ones with the person.", example: "/me/events?$filter=subject eq '1:1 Priya / Alex'" },
        { tool: "ask", use: "Summarise notes and actions from previous one-on-ones.", example: "Actions and topics from my last three 1:1s with Priya" },
        { tool: "ask", use: "Find recent work, wins, escalations and asks from the person.", example: "What has Priya shipped, escalated or asked me for in the last two weeks?" },
      ],
      steps: [
        "Find the meeting and the last few one-on-ones with the person.",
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
        "Debriefs a meeting the executive attended or missed. Uses Work IQ to read the Teams meeting recap, transcript, chat and shared files in Microsoft 365, then extracts decisions, actions with owners and dates, open questions and the follow-up note. Use when asked what happened in a meeting, what did we decide, what are my actions from the meeting, to write the follow-up email, or to catch up on a meeting I missed.",
      inputs: [
        "The meeting: title, date or a link. Default: the executive's most recent meeting.",
        "Who the follow-up goes to (attendees, a wider group, or just the executive).",
      ],
      workiqValue:
        "Transcripts are long and decisions are easy to miss. Work IQ reads the recap, transcript and meeting chat together and links each action to the moment it was agreed, so follow-ups are accurate.",
      workiq: [
        { tool: "fetch", use: "Identify the meeting and its attendees.", example: "/me/calendarView?startDateTime=2026-12-02T00:00&endDateTime=2026-12-02T23:59" },
        { tool: "ask", use: "Extract decisions, actions, owners and open questions from the recap and transcript.", example: "Decisions and action items with owners from today's pricing council meeting" },
        { tool: "retrieve", use: "Find files shared in the meeting.", example: "Files shared in the pricing council meeting on 2 December" },
        { tool: "create_entity", use: "Save the follow-up as a mail draft, only after approval.", example: "Draft follow-up to pricing council attendees", approval: true },
      ],
      steps: [
        "Identify the meeting and confirm it with the user if more than one matches.",
        "Ask Work IQ for decisions, actions, owners, dates and open questions. Cite the recap or transcript.",
        "Mark actions without a clear owner or date and suggest one.",
        "Highlight what the executive personally owes and any decision that conflicts with an earlier one.",
        "Draft the follow-up note and offer to save it as a draft.",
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
        "Write the follow-up email from the Contoso QBR.",
      ],
      related: ["exec-commitment-tracker", "exec-weekly-synthesis"],
    },
  ],
};
