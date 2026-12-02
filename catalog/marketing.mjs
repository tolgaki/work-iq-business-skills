// Marketing vertical. Source scenarios: the "10 scenarios across 6 functions" slide, Marketing column.
// Skills with `scenario` map to a slide bullet. Skills without it are additions.

export default {
  id: "marketing",
  order: 6,
  vertical: "Marketing",
  plugin: "workiq-marketing",
  displayName: "Work IQ Marketing",
  tagline: "Plan, produce, launch and measure campaigns with the decisions, messaging and feedback already in mail, meetings and files.",
  description:
    "Marketing skills for product marketers, campaign and content teams, brand, events, communications and marketing operations. Drafts campaign assets and launch kits, governs messaging, audits content drift, runs campaign and event command centres, synthesises customer signals, shapes competitive responses and writes post-launch readouts, grounded in Microsoft 365 email, meetings, Teams, files and connected marketing data through Work IQ.",
  persona: "Product marketers, campaign and content managers, brand and communications teams, event managers and marketing operations.",
  keywords: ["marketing", "campaigns", "product-launch", "messaging", "content", "events", "competitive"],
  defaultPrompts: [
    "Build the launch kit for the Contoso Copilot add-on from the approved messaging and launch decisions.",
    "Audit our product pages and sales decks for drift from the current messaging house.",
    "Write the 30-day post-launch readout for the spring release.",
  ],
  skills: [
    {
      name: "campaign-asset-production",
      scenario: "Campaign asset production",
      title: "Campaign asset production",
      summary: "Drafts on-brief campaign assets, such as emails, ads, social posts and landing copy, from the approved brief, messaging house and brand rules.",
      description:
        "Produces first drafts of campaign assets: nurture emails, paid and social ad copy, landing page copy, blog outlines and sales one-pagers. Grounds every draft in the approved campaign brief, messaging house, brand voice guide and proof points found in Microsoft 365 through Work IQ. Use when asked to write campaign copy, create asset variants, build an asset pack for a campaign, or adapt copy for a new channel, segment or region.",
      inputs: [
        "Campaign name or brief. Work IQ can find the latest brief if the user names the campaign.",
        "Assets needed: type, channel, length limits and number of variants.",
        "Audience segment, region and language.",
        "Call to action and destination link, if known.",
      ],
      workiqValue:
        "The brief, the approved messaging house, the brand guide and the proof points all sit on SharePoint, and the last-minute changes sit in Teams threads. Work IQ pulls the approved versions and recent decisions, so drafts start on-message instead of from a blank page.",
      workiq: [
        { tool: "retrieve", use: "Find the campaign brief, messaging house, brand voice guide and approved proof points.", example: "Q1 Contoso Analytics nurture campaign brief and approved messaging house" },
        { tool: "ask", use: "Find recent changes to the brief or messaging agreed in meetings and chats.", example: "What changes to the Analytics campaign messaging were agreed in the last two weeks? Cite meetings or chats." },
        { tool: "fetch_blob", use: "Read the brief, messaging house or a previous high-performing asset.", example: "Open the linked messaging house document" },
        { tool: "create_entity", use: "Optionally save the asset pack as a draft document in the user's OneDrive, only after approval.", example: "Create 'Analytics nurture asset pack v1.docx'", approval: true },
      ],
      steps: [
        "Find the approved brief and messaging house and confirm their version, owner and date.",
        "Extract the audience, key message, pillars, proof points, call to action and mandatory terms.",
        "Check Work IQ for later decisions that change the brief and apply them, citing the source.",
        "Draft each asset and variant within the channel's length limits, in the brand voice.",
        "Tag every claim with its proof point and source. Mark claims with no approved proof as **Needs substantiation**.",
        "List what needs brand, legal or regional review before use. Offer to save the pack as a draft document.",
      ],
      output: [
        "Brief recap: audience, key message, call to action, source version.",
        "Asset drafts by channel, with character counts and variants.",
        "Claims table: claim, proof point, source, status.",
        "Review checklist: brand, legal, regional and accessibility items.",
      ],
      guardrails: [
        "Use only approved claims and proof points. Never invent statistics, customer names, quotes or awards.",
        "Drafts are for brand and legal review. Do not publish, schedule or upload them to any channel.",
        "Do not use customer names or logos unless a cited reference approval exists.",
      ],
      examples: [
        "Write three nurture emails and five LinkedIn ads for the Analytics campaign.",
        "Adapt the US landing page copy for the UK and German launch.",
        "Create a one-pager for sellers from the new campaign brief.",
      ],
      related: ["launch-kit-builder", "messaging-governance-review", "content-calendar-planner"],
    },
    {
      name: "launch-kit-builder",
      scenario: "Launch kits",
      title: "Launch kit builder",
      summary: "Assembles a complete product launch kit, including positioning, FAQ, sales enablement and channel assets, from launch decisions and approved materials.",
      description:
        "Builds a go-to-market launch kit for a product, feature or release: positioning summary, key messages, FAQ, objection handling, seller one-pager, partner brief, internal announcement and launch timeline. Uses Work IQ to collect launch decisions from meetings, approved messaging and pricing from SharePoint and open questions from Teams. Use when asked to build a launch kit, prepare launch materials, write a launch FAQ, or check launch readiness.",
      inputs: [
        "Product or feature, launch tier and launch date.",
        "Audiences for the kit: sellers, partners, support, customers, press or employees.",
        "Existing kit template, if the team has one. Work IQ can find the last kit used.",
      ],
      workiqValue:
        "Launch decisions are made in meetings, pricing is settled in email, and the positioning doc changes in Teams. Work IQ brings the latest agreed version of each together, so the kit reflects what was actually decided, and shows what is still open.",
      workiq: [
        { tool: "retrieve", use: "Find the positioning doc, messaging house, pricing sheet, product specs and the previous launch kit.", example: "Contoso Copilot add-on positioning, pricing and the last launch kit template" },
        { tool: "ask", use: "Summarise launch decisions from meetings and chats: date, tier, pricing, naming, availability.", example: "What was decided about naming, pricing and GA date for the Copilot add-on? Cite meeting recaps." },
        { tool: "ask", use: "Find open questions and unresolved risks raised by product, legal or sales.", example: "Unresolved questions about the Copilot add-on launch in the launch Teams channel" },
        { tool: "fetch_blob", use: "Read the template and key source documents.", example: "Open the launch kit template on the PMM site" },
        { tool: "create_entity", use: "Optionally create the kit as a draft document in the user's OneDrive, only after approval.", example: "Create 'Copilot add-on launch kit DRAFT.docx'", approval: true },
      ],
      steps: [
        "Confirm product, tier, date and audiences. Find the team's last launch kit to reuse its structure.",
        "Collect decisions with Work IQ and record each with date, decider and source.",
        "Draft each kit component from approved messaging, using only decided facts.",
        "Mark undecided items, such as pricing, naming or availability, as **TBC** with the owner and the thread where it is being discussed.",
        "Build the launch timeline and readiness checklist with owners.",
        "Offer to create the kit as a draft document for review.",
      ],
      output: [
        "Readiness summary: components ready, drafted and blocked.",
        "Kit contents: positioning, key messages, FAQ, objection handling, seller one-pager, partner brief, internal announcement.",
        "Decision log: decision, date, decider, source.",
        "Open items with owner and due date.",
        "Launch timeline.",
      ],
      guardrails: [
        "Do not state pricing, dates or availability that are not confirmed in a cited decision.",
        "Keep embargoed or confidential launch details out of any external-facing draft and mark the kit's audience on every component.",
      ],
      examples: [
        "Build the launch kit for the Copilot add-on going GA on 15 March.",
        "Write the seller FAQ and objection handling for the new pricing tier.",
        "What's still missing before we can ship the launch kit?",
      ],
      related: ["campaign-asset-production", "messaging-governance-review", "press-and-analyst-briefing-prep", "post-launch-readout"],
    },
    {
      name: "messaging-governance-review",
      scenario: "Messaging governance",
      title: "Messaging governance review",
      summary: "Checks drafts against the approved messaging house, brand rules and claims register, and flags off-message or unsubstantiated content.",
      description:
        "Reviews a draft asset, deck, web page, press release or script against the approved messaging house, naming and terminology rules, brand voice guide and claims register held in Microsoft 365. Uses Work IQ to find the current approved versions and recent messaging decisions. Use when asked to check whether copy is on-message, review content before publishing, verify claims and product names, or answer what the approved message is for a product.",
      inputs: [
        "The draft to review: pasted text or a file link.",
        "Product, audience and channel.",
        "Which standards apply, if the team has several (corporate, product or regional).",
      ],
      workiqValue:
        "The messaging house, naming guide and claims register are usually on a SharePoint site, but approvals and exceptions live in email. Work IQ finds the current version and any approved exceptions, so the review follows today's rules and not last year's.",
      workiq: [
        { tool: "retrieve", use: "Find the current messaging house, naming guide, brand voice guide and claims register.", example: "Approved messaging house and product naming guidelines for Contoso Analytics" },
        { tool: "ask", use: "Find recent messaging decisions and approved exceptions.", example: "Has brand approved using 'AI-powered' in Analytics headlines? Cite the approval." },
        { tool: "fetch_blob", use: "Read the draft or the standard documents in full.", example: "Open the linked draft press release" },
      ],
      steps: [
        "Find the governing standards and confirm each is the current version, with owner and date.",
        "Check the draft for key message alignment, pillar coverage, product names and trademarks, banned or restricted terms, and tone.",
        "Check each claim against the claims register. Mark claims as approved, approved with qualifier, or unsubstantiated.",
        "Rate each finding: must fix, should fix or suggestion. Quote the rule it breaks.",
        "Propose replacement wording that uses approved language.",
      ],
      output: [
        "Verdict: on-message, minor fixes or major rework.",
        "Findings table: excerpt, issue, rule and source, severity, suggested fix.",
        "Claims check: claim, status, proof point or gap.",
        "Items needing brand or legal sign-off.",
      ],
      guardrails: [
        "This is a pre-review aid. It does not replace brand or legal approval and must not be presented as sign-off.",
        "Flag comparative, superlative, pricing, security, privacy and regulatory claims for legal review every time.",
      ],
      examples: [
        "Is this press release on-message for the Analytics launch?",
        "Check this partner deck for wrong product names and unapproved claims.",
        "What is the approved one-line description of Contoso Analytics?",
      ],
      related: ["content-drift-audit", "campaign-asset-production", "launch-kit-builder"],
    },
    {
      name: "campaign-optimization",
      scenario: "Campaign optimization",
      title: "Campaign optimisation",
      summary: "Diagnoses in-flight campaign performance against goals and recommends budget, audience, creative and channel changes with evidence.",
      description:
        "Analyses an in-flight campaign's performance against its goals and benchmarks, finds the drivers of under- and over-performance, and recommends changes to budget, audience, creative, offer and channel mix. Uses Work IQ to read performance reports, connected marketing automation and analytics data, agency updates and team discussion in Microsoft 365. Use when asked how a campaign is doing, why results are down, where to shift spend, or what to test next.",
      inputs: [
        "Campaign name and flight dates.",
        "Goals and KPIs, such as MQLs, pipeline, CPL, CTR or conversion rate. Work IQ can find them in the brief.",
        "Performance data: an export, report link or connected source.",
        "Constraints: budget, channels that cannot change, brand rules.",
      ],
      workiqValue:
        "Performance numbers come from ad platforms and marketing automation; the reasons come from agency emails, sales feedback in Teams and test plans on SharePoint. Work IQ joins them, so recommendations are explained, not just a list of metrics.",
      workiq: [
        { tool: "discover", use: "Check whether marketing automation, ad platform, CRM or web analytics data is available through Copilot connectors.", example: "Connected sources for campaign performance, leads or web analytics" },
        { tool: "retrieve", use: "Find the brief with goals, the latest performance reports and the test plan.", example: "Analytics nurture campaign brief and weekly performance report" },
        { tool: "ask", use: "Find agency updates, sales feedback on lead quality and decisions already made about the campaign.", example: "What have sales and the agency said about lead quality from the Analytics campaign this month?" },
        { tool: "fetch_blob", use: "Read the performance export or dashboard extract.", example: "Open the linked weekly performance workbook" },
      ],
      steps: [
        "Restate goals and pacing: spend, volume and efficiency to date against plan.",
        "Break performance down by channel, audience, creative and region. Find the biggest gaps and wins.",
        "Use Work IQ to find explanations: creative changes, tracking issues, sales feedback, competitor activity or budget changes.",
        "Recommend changes with expected impact, confidence and the evidence behind each.",
        "Propose tests with a hypothesis, success metric and duration.",
        "Draft a short update for the campaign owner (unsent).",
      ],
      output: [
        "Performance summary: KPIs versus goal and pacing.",
        "Breakdown table: segment, spend, result, efficiency, versus goal, driver, source.",
        "Recommendations: change, expected impact, confidence, evidence.",
        "Test plan.",
        "Draft owner update (unsent).",
      ],
      guardrails: [
        "Never invent metrics. Every number comes from user data, a cited report or a connected source; say which.",
        "Do not change budgets, bids, audiences or live campaigns. Recommendations are for the campaign owner.",
        "Call out tracking or attribution gaps before drawing conclusions from them.",
      ],
      examples: [
        "How is the Analytics nurture campaign pacing against its MQL goal?",
        "CPL doubled on LinkedIn last week. Why, and what should we change?",
        "Where should we move the remaining Q4 budget?",
      ],
      related: ["campaign-command-center", "post-launch-readout"],
    },
    {
      name: "content-drift-audit",
      scenario: "Content drift audits",
      title: "Content drift audit",
      summary: "Finds published and in-use content that has drifted from current messaging, naming, pricing or product facts, and prioritises fixes.",
      description:
        "Audits a set of content, such as web pages, sales decks, datasheets, partner materials and templates, for drift from the current messaging house, product names, pricing, feature facts and brand rules. Uses Work IQ to find the content in SharePoint and OneDrive, the current standards and the decisions that changed them. Use when asked to find outdated content, check assets after a rebrand or pricing change, clean up a content library, or list what must be updated after a launch.",
      inputs: [
        "Content in scope: SharePoint library, folder, list of URLs or asset tracker.",
        "What changed: new messaging, naming, pricing, feature set or brand guidelines, with the effective date.",
        "Priority rules, such as customer-facing first or most-used first.",
      ],
      workiqValue:
        "Old decks and datasheets keep circulating in SharePoint and Teams long after messaging changes. Work IQ finds the copies people actually use, the change decisions and their dates, and the owners, so the audit targets the content that matters.",
      workiq: [
        { tool: "retrieve", use: "Find content in scope and the current standards.", example: "Sales decks and datasheets mentioning Contoso Insights in the Field Enablement site" },
        { tool: "call_function", use: "Search files across Microsoft 365 for outdated terms or old product names.", example: "/search/query for files containing 'Contoso Insights' modified before the rename date" },
        { tool: "ask", use: "Find the decisions that changed messaging, naming or pricing, and their effective dates.", example: "When was Contoso Insights renamed to Contoso Analytics, and who approved it?" },
        { tool: "fetch_blob", use: "Read each asset to check its text against the standards.", example: "Open the Q2 partner pitch deck" },
      ],
      steps: [
        "Build the change list: old fact, new fact, effective date and source.",
        "Build the content inventory with owner, last modified date and location.",
        "Check each asset for outdated names, messages, pricing, claims, logos and legal lines.",
        "Rate drift: critical (wrong price, retired product, invalid claim), major (old messaging) or minor (style).",
        "Prioritise by severity and audience. Name the owner for each fix.",
        "Draft notes to owners asking for updates (unsent).",
      ],
      output: [
        "Drift summary: assets checked, counts by severity.",
        "Drift table: asset, location, owner, issue, old versus new text, severity, source.",
        "Fix plan in priority order.",
        "Draft owner notes (unsent).",
      ],
      guardrails: [
        "Do not edit, move, archive or delete content. Recommend changes to the owner.",
        "Say which locations were not searched or not accessible, so the audit is not read as complete.",
      ],
      examples: [
        "Find every deck that still says Contoso Insights.",
        "Audit the partner portal content after the March pricing change.",
        "Which datasheets on the PMM site are older than the current messaging house?",
      ],
      related: ["messaging-governance-review", "launch-kit-builder"],
    },
    {
      name: "campaign-command-center",
      scenario: "Campaign command center",
      title: "Campaign command centre",
      summary: "Gives one live view of every active campaign: status, milestones, blockers, approvals, spend and owners.",
      description:
        "Produces a command-centre view across active campaigns: status, upcoming milestones, overdue tasks, pending approvals, budget and pacing, risks and owners. Uses Work IQ to read the campaign tracker and calendar, approval emails, agency threads and Teams channels in Microsoft 365, plus connected marketing data. Use when a marketing lead asks what is happening across campaigns, what is blocked or at risk, for a weekly campaign stand-up, or what needs their decision.",
      inputs: [
        "Campaigns in scope, or the tracker, plan or Planner board that lists them.",
        "Time window. Default: this week and the next two weeks.",
        "Thresholds for risk, such as overspend percentage or days late.",
      ],
      workiqValue:
        "Campaign status is scattered across a tracker, approval emails, agency threads and Teams channels. Work IQ reads them together, so blockers and pending approvals show up before a launch date slips.",
      workiq: [
        { tool: "retrieve", use: "Find the campaign tracker, marketing calendar and budget sheet.", example: "FY27 Q1 campaign tracker and marketing calendar" },
        { tool: "ask", use: "Find blockers, delays and pending approvals in mail and campaign channels.", example: "Which campaign assets are waiting for legal or brand approval this week? Cite the threads." },
        { tool: "discover", use: "Check for connected marketing automation or project data to read live status and spend.", example: "Connected sources for campaigns, budgets or project tasks" },
        { tool: "call_function", use: "Check approvers' availability when an approval is on the critical path.", example: "Free/busy for the brand approver on Thursday" },
      ],
      steps: [
        "List active and upcoming campaigns with owner, stage, launch date and budget.",
        "Overlay Work IQ evidence: completed milestones, blockers raised, approvals pending and agency delays.",
        "Rate each campaign Green, Amber or Red and give the reason and source.",
        "List decisions needed from the user, with the deadline and the thread.",
        "Draft the stand-up summary and nudges for overdue owners (unsent).",
      ],
      output: [
        "Portfolio summary: campaigns by status, spend versus plan.",
        "Campaign table: campaign, owner, stage, next milestone, status, issue, source.",
        "Decisions needed and pending approvals.",
        "Next two weeks' milestones.",
        "Draft stand-up note and nudges (unsent).",
      ],
      guardrails: [
        "Status comes from cited evidence. If a campaign has no recent update, say **No update found** instead of assuming it is on track.",
      ],
      examples: [
        "What's the status of all Q1 campaigns?",
        "Which campaigns are blocked on approvals this week?",
        "Draft Monday's campaign stand-up summary.",
      ],
      related: ["campaign-optimization", "content-calendar-planner", "event-command-center"],
    },
    {
      name: "event-command-center",
      scenario: "Event command center",
      title: "Event command centre",
      summary: "Runs an event from one view: logistics, speakers, content, registrations, risks and follow-ups, before, during and after the event.",
      description:
        "Runs a command-centre view for a conference, customer event, field event or webinar: run-of-show, logistics, speakers and content status, registration and attendance, vendor issues, risks and follow-ups. Uses Work IQ to read the event plan, vendor and speaker email, Teams channels, calendars and connected registration data in Microsoft 365. Use when asked where event preparation stands, what is at risk, for a daily event briefing, speaker status, or the follow-up list after the event.",
      inputs: [
        "Event name, date, location or platform.",
        "Phase: planning, event week, live day or post-event.",
        "Event plan, run-of-show or tracker, if one exists. Work IQ can find it.",
      ],
      workiqValue:
        "Events run on email with venues, agencies and speakers, plus a busy Teams channel. Work IQ pulls the latest confirmations, changes and open issues, so the team sees what is confirmed and what is not.",
      workiq: [
        { tool: "retrieve", use: "Find the event plan, run-of-show, budget and speaker tracker.", example: "Contoso Summit 2027 run-of-show and speaker tracker" },
        { tool: "ask", use: "Find speaker confirmations, venue and vendor issues and changes in mail and the event channel.", example: "Which Summit speakers have not confirmed or sent slides? Cite emails." },
        { tool: "discover", use: "Check for connected registration, event or CRM data.", example: "Connected sources for event registrations or attendees" },
        { tool: "fetch", use: "Read speakers' calendar events for rehearsals and sessions.", example: "/me/events?$filter=contains(subject,'Summit rehearsal')" },
        { tool: "create_entity", use: "Optionally create a rehearsal or check-in meeting, only after approval.", example: "Create 'Summit keynote rehearsal' on 3 March", approval: true },
      ],
      steps: [
        "Confirm the event and phase. Load the plan, run-of-show and trackers.",
        "Check each workstream with Work IQ evidence: venue or platform, speakers, content, registration, vendors, travel, budget.",
        "Rate each workstream Green, Amber or Red with reason, owner and source.",
        "List risks and contingencies, with the decision needed and its deadline.",
        "After the event, list follow-ups: speaker thanks, attendee and lead hand-offs, vendor invoices, lessons learned.",
        "Draft the daily briefing and owner nudges (unsent).",
      ],
      output: [
        "Event readiness: days to go, workstreams by status.",
        "Workstream table: area, owner, status, issue, source.",
        "Speaker and session tracker.",
        "Risks and decisions needed.",
        "Draft daily briefing or post-event follow-up list.",
      ],
      guardrails: [
        "Do not confirm, cancel or change bookings, contracts or registrations.",
        "Keep attendee personal data to what the task needs. Do not export attendee lists outside approved systems.",
      ],
      examples: [
        "Where are we on Contoso Summit prep? It's two weeks out.",
        "Which speakers haven't sent slides yet?",
        "Build the post-event follow-up list for the Seattle roadshow.",
      ],
      related: ["campaign-command-center", "webinar-follow-up"],
    },
    {
      name: "marketing-customer-signal-synthesis",
      scenario: "Customer-signal synthesis",
      title: "Customer-signal synthesis",
      summary: "Synthesises what customers are saying, from field feedback, support themes, win-loss notes and research, into themes that shape messaging and campaigns.",
      description:
        "Synthesises customer signals for marketing: field feedback from sellers, support and escalation themes, win-loss notes, survey and research results, event feedback and customer meeting notes. Uses Work IQ to read Teams channels, email, meeting recaps and research files in Microsoft 365, plus connected CRM or survey data. Use when asked what customers are saying, which pain points to message, how a segment reacts to a launch, or for voice-of-customer input to a brief.",
      inputs: [
        "Question or decision the synthesis supports, such as a campaign brief or messaging refresh.",
        "Scope: product, segment, region and time window. Default: last 90 days.",
        "Sources to include or exclude.",
      ],
      workiqValue:
        "Real customer language is spread across seller notes in Teams, customer meeting recaps, support escalations and research decks. Work IQ collects it with sources and dates, so themes are backed by real quotes rather than anecdotes.",
      workiq: [
        { tool: "ask", use: "Find customer feedback and objections raised by the field in mail, chats and meeting recaps.", example: "What objections have customers raised about Contoso Analytics pricing in the last 90 days? Cite sources." },
        { tool: "retrieve", use: "Find research reports, survey results, win-loss analyses and event feedback.", example: "Contoso Analytics win-loss analysis and customer survey results FY26" },
        { tool: "discover", use: "Check for connected CRM, survey or support data.", example: "Connected sources for customer feedback, surveys or support cases" },
        { tool: "fetch", use: "Read the full message or chat before quoting a customer.", example: "/chats/{id}/messages/{id}" },
      ],
      steps: [
        "Confirm the question, scope and window.",
        "Collect signals with Work IQ and tag each with source type, segment, date and sentiment.",
        "Group signals into themes. Count how often each appears and across how many customers or sources.",
        "Pick representative quotes for each theme, anonymised where needed.",
        "Separate strong signals from single anecdotes and say how confident each theme is.",
        "Translate themes into implications for messaging, campaigns and product feedback.",
      ],
      output: [
        "Top themes and what they mean for marketing.",
        "Theme table: theme, frequency, segments, sentiment, representative quote, sources.",
        "Implications: messaging, proof points, campaign ideas, product feedback.",
        "Confidence and gaps in coverage.",
      ],
      guardrails: [
        "Do not use customer names or quotes in external content without a cited customer approval.",
        "Do not present a single anecdote as a trend. Show counts and sources.",
      ],
      examples: [
        "What are customers saying about the new Analytics pricing?",
        "Give me voice-of-customer input for the mid-market campaign brief.",
        "What did attendees say about our Summit keynote?",
      ],
      related: ["marketing-persona-research", "marketing-competitive-response", "campaign-asset-production"],
    },
    {
      name: "marketing-competitive-response",
      scenario: "Competitive response",
      title: "Competitive response",
      summary: "Assesses a competitor move and drafts the marketing response: positioning, talking points, proof and recommended actions.",
      description:
        "Builds a marketing response to a competitor move, such as a launch, price change, campaign, analyst report or attack messaging. Uses Work IQ to find internal competitive intelligence, battlecards, field reports from Teams and email, and past responses in Microsoft 365, and the host's web tool for public information when available. Use when asked how to respond to a competitor announcement, to update a battlecard, for reactive talking points, or what the field is hearing about a competitor.",
      inputs: [
        "Competitor and the move to respond to, with a link if public.",
        "Products, segments and regions affected.",
        "Response options in scope: talking points, battlecard update, campaign, PR or no response.",
      ],
      workiqValue:
        "The best competitive intelligence is internal: what sellers hear in deals, what analysts said in briefings, past battlecards and what worked last time. Work IQ brings that together so the response is grounded in field reality, not only the competitor's press release.",
      workiq: [
        { tool: "retrieve", use: "Find current battlecards, competitive analyses and past responses.", example: "Fabrikam battlecard and competitive response from their last pricing change" },
        { tool: "ask", use: "Find what sellers, partners and analysts are saying about the competitor move.", example: "What are sellers hearing from customers about Fabrikam's new free tier? Cite chats and emails." },
        { tool: "list_agents", use: "Find a competitive intelligence Copilot agent, if the organisation has one.", example: "Agents for competitive intelligence" },
        { tool: "ask", use: "Ask the competitive agent for structured context, when available.", example: "Summarise Fabrikam's positioning versus Contoso Analytics (agentId set)" },
      ],
      steps: [
        "Summarise the competitor move from public sources and internal reports. Label which is which.",
        "Assess impact: affected products, segments and deals, and how the field is reacting.",
        "Compare against our approved positioning and proof points. Find where we win, where we are exposed and what is new.",
        "Recommend a response level: no action, field guidance, battlecard update, campaign or PR.",
        "Draft talking points, objection handling and battlecard changes using approved claims.",
        "List what needs legal review, especially comparative claims.",
      ],
      output: [
        "Bottom line: what happened, how much it matters, recommended response.",
        "Impact assessment with field evidence.",
        "Positioning comparison: area, competitor claim, our position, proof, source.",
        "Draft talking points and battlecard updates.",
        "Legal review items.",
      ],
      guardrails: [
        "Comparative claims must be factual, current and substantiated. Flag every comparative claim for legal review.",
        "Do not paste internal information into public web searches.",
        "Do not disparage competitors or speculate about their intentions as fact.",
      ],
      examples: [
        "Fabrikam just launched a free tier. How should we respond?",
        "Update the Fabrikam battlecard with what the field is hearing.",
        "Draft reactive talking points for sellers on Northwind's price cut.",
      ],
      related: ["marketing-customer-signal-synthesis", "messaging-governance-review", "press-and-analyst-briefing-prep"],
    },
    {
      name: "post-launch-readout",
      scenario: "Post-launch readouts",
      title: "Post-launch readout",
      summary: "Writes a post-launch readout: results against goals, what worked, what did not, field and customer reaction, and lessons for next time.",
      description:
        "Writes a 30, 60 or 90 day post-launch readout for a product, feature or campaign launch: goals versus results, adoption and pipeline, media and analyst coverage, field and customer reaction, execution issues and lessons learned. Uses Work IQ to read launch goals, performance reports, connected marketing data, Teams feedback and retrospective notes in Microsoft 365. Use when asked for a launch readout, launch retrospective, results summary for leadership or lessons learned.",
      inputs: [
        "Launch name, date and readout window (30, 60 or 90 days).",
        "Goals and KPIs. Work IQ can find them in the launch plan.",
        "Results data: reports, exports or connected sources.",
        "Audience for the readout, such as the marketing leadership team or the executive staff.",
      ],
      workiqValue:
        "Results sit in dashboards, but the story behind them sits in launch-channel chatter, field feedback and retro meetings. Work IQ joins numbers with that context, so the readout explains why results landed where they did.",
      workiq: [
        { tool: "retrieve", use: "Find the launch plan with goals, performance reports and coverage summaries.", example: "Spring release launch plan, KPIs and 30-day results report" },
        { tool: "discover", use: "Check for connected marketing automation, web analytics or CRM data for launch results.", example: "Connected sources for pipeline, leads or web traffic" },
        { tool: "ask", use: "Summarise field and customer reaction and execution issues from mail, chats and meetings.", example: "What went well and badly in the spring launch? Cite the launch channel and retro notes." },
        { tool: "fetch_blob", use: "Read the results workbook or retro notes.", example: "Open the linked launch results workbook" },
      ],
      steps: [
        "Restate the launch goals and KPIs with their source.",
        "Report results against each goal with the data source. Mark metrics with no data as **Not measured**.",
        "Summarise reaction from customers, field, partners, media and analysts with evidence.",
        "Identify what worked and what did not, with the cause where the evidence shows it.",
        "Write lessons learned and recommendations, each with a suggested owner.",
        "Draft an executive summary for the named audience.",
      ],
      output: [
        "Executive summary.",
        "Scorecard: KPI, goal, result, status, source.",
        "Reaction summary by audience.",
        "What worked, what did not and why.",
        "Lessons and recommendations with owners.",
      ],
      guardrails: [
        "Never invent or round up results. Show the data source and date for each number.",
        "Separate correlation from cause. Say when attribution is uncertain.",
      ],
      examples: [
        "Write the 30-day readout for the spring release.",
        "How did the Analytics launch do against its pipeline goal, and why?",
        "Summarise lessons learned from the Copilot add-on launch for the next one.",
      ],
      related: ["campaign-optimization", "launch-kit-builder", "marketing-customer-signal-synthesis"],
    },
    {
      name: "content-calendar-planner",
      title: "Content calendar planner",
      summary: "Builds or updates the marketing content calendar from launches, campaigns, events and team capacity, and flags conflicts and gaps.",
      description:
        "Plans the marketing content calendar for a month or quarter: launches, campaigns, events, blog and social themes, newsletters and seasonal moments, with owners and due dates. Uses Work IQ to read the launch roadmap, campaign plans, event dates, existing calendar and team availability in Microsoft 365. Use when asked to plan the content calendar, find gaps or clashes, schedule content around a launch, or see who is overloaded.",
      inputs: [
        "Period to plan and channels in scope.",
        "Current calendar or tracker, if one exists.",
        "Priorities: launches, campaigns, themes and must-hit dates.",
      ],
      workiqValue:
        "Launch dates move in product meetings, event dates sit in calendars and content owners' capacity shows in their schedules. Work IQ brings these together, so the calendar reflects real dates and real capacity.",
      workiq: [
        { tool: "retrieve", use: "Find the launch roadmap, campaign plans and existing content calendar.", example: "Q1 launch roadmap and marketing content calendar" },
        { tool: "ask", use: "Find recent date changes for launches and events.", example: "Have any Q1 launch or event dates moved in the last month? Cite the decisions." },
        { tool: "call_function", use: "Check content owners' availability around key dates.", example: "Free/busy for the content team in the week of 10 February" },
        { tool: "create_entity", use: "Optionally create calendar placeholders for key publish dates, only after approval.", example: "Create 'Analytics launch blog publish' on 15 March", approval: true },
      ],
      steps: [
        "List fixed dates: launches, events, earnings, holidays and blackout periods, each with a source.",
        "Place campaigns and content pieces with owner, channel and due date.",
        "Check for clashes, overloaded owners, empty weeks and content with no clear theme.",
        "Propose changes to balance the calendar and cover gaps.",
        "Offer to create calendar placeholders for approved dates.",
      ],
      output: [
        "Calendar view by week: date, item, channel, owner, status.",
        "Conflicts and gaps.",
        "Owner workload summary.",
        "Proposed changes.",
      ],
      guardrails: ["Do not schedule or publish content on any channel. The calendar is a plan for the team to approve."],
      examples: [
        "Plan the Q1 content calendar around the Analytics launch and Summit.",
        "Where are the gaps in next month's social calendar?",
        "Who on the content team is overloaded in February?",
      ],
      related: ["campaign-command-center", "campaign-asset-production"],
    },
    {
      name: "press-and-analyst-briefing-prep",
      title: "Press and analyst briefing prep",
      summary: "Prepares a spokesperson for a press interview or analyst briefing with background, likely questions, approved answers and history with the contact.",
      description:
        "Prepares a briefing pack for a press interview, analyst briefing or inquiry: the journalist or analyst's recent coverage and prior interactions, the briefing goal, key messages, likely and difficult questions, approved answers and topics to avoid. Uses Work IQ to find past briefings, analyst relations notes, PR agency emails and approved messaging in Microsoft 365. Use when asked to prepare for a press interview, analyst briefing, analyst inquiry or media day, or for the history of the relationship with a journalist or firm.",
      inputs: [
        "Journalist or analyst, outlet or firm, date and format.",
        "Spokesperson and the goal of the briefing.",
        "Topics, announcements and any embargo.",
      ],
      workiqValue:
        "History with a journalist or analyst lives in past briefing notes, agency emails and inquiry follow-ups. Work IQ finds it, so the spokesperson knows what was said before, what was promised and which questions are still open.",
      workiq: [
        { tool: "ask", use: "Find prior interactions, commitments and open follow-ups with the contact or firm.", example: "Past briefings and follow-ups with the analyst covering us at Northwind Research. Cite notes and emails." },
        { tool: "retrieve", use: "Find approved messaging, the press release, Q&A and agency briefing notes.", example: "Analytics launch press release, approved Q&A and agency briefing doc" },
        { tool: "fetch", use: "Read the calendar event for attendees and logistics.", example: "/me/events/{id}" },
      ],
      steps: [
        "Confirm the contact, format, goal and embargo.",
        "Summarise the contact's history with us and their recent public coverage, labelling internal and public sources.",
        "Set out three key messages with approved proof points.",
        "List likely and difficult questions with suggested answers using approved language.",
        "List topics to avoid or defer, such as unannounced roadmap, financials and customers without approval.",
        "Note follow-ups promised in earlier briefings that should be closed.",
      ],
      output: [
        "Briefing at a glance: who, when, goal, embargo.",
        "Contact profile and relationship history.",
        "Key messages and proof points.",
        "Questions and suggested answers.",
        "Topics to avoid and follow-ups owed.",
      ],
      guardrails: [
        "Answers use approved messaging only. Flag anything forward-looking, financial or about unannounced products for communications and legal review.",
        "Do not paste internal information into public web searches.",
      ],
      examples: [
        "Prep our CMO for tomorrow's interview with the Northwind Tech Weekly reporter.",
        "Brief me for the analyst inquiry with Northwind Research on Thursday.",
        "What did we promise analysts at the last briefing?",
      ],
      related: ["launch-kit-builder", "marketing-competitive-response", "messaging-governance-review"],
    },
    {
      name: "marketing-persona-research",
      title: "Persona and segment research",
      summary: "Builds or refreshes buyer personas and segment profiles from research, customer conversations and field knowledge.",
      description:
        "Builds or refreshes buyer personas and segment profiles: roles, goals, pain points, buying triggers, objections, preferred channels and the language buyers use. Uses Work IQ to read research reports, customer meeting notes, seller and partner insights in Teams and email, and connected CRM data in Microsoft 365. Use when asked to create or update a persona, profile a segment or buying committee, or check whether existing personas still match what customers say.",
      inputs: [
        "Persona or segment to build or refresh.",
        "Existing persona documents, if any. Work IQ can find them.",
        "Products and regions in scope.",
      ],
      workiqValue:
        "Persona decks get stale while sellers and customer success hear the real story every week. Work IQ compares the documented persona with recent customer conversations, so updates are based on evidence.",
      workiq: [
        { tool: "retrieve", use: "Find current persona documents and segment research.", example: "Mid-market IT decision maker persona and FY26 segment research" },
        { tool: "ask", use: "Find what buyers in this segment care about, from meeting recaps and seller notes.", example: "What do mid-market IT directors ask about in Contoso Analytics evaluations? Cite meetings and chats." },
        { tool: "discover", use: "Check for connected CRM or survey data on roles and segments.", example: "Connected sources for opportunity contacts or survey responses" },
      ],
      steps: [
        "Load the existing persona and note its date and source.",
        "Collect recent evidence with Work IQ and tag it by role, segment and date.",
        "Update each persona field and cite the evidence for it.",
        "Show what changed from the previous version and why.",
        "Suggest messaging and channel implications.",
      ],
      output: [
        "Persona profile: role, goals, pains, triggers, objections, channels, buyer language.",
        "Changes from the previous version with evidence.",
        "Messaging and channel implications.",
        "Evidence gaps to fill with research.",
      ],
      guardrails: [
        "Personas describe roles, not real people. Do not include identifiable customer details.",
        "Mark fields based on fewer than three sources as low confidence.",
      ],
      examples: [
        "Refresh our mid-market IT director persona with what customers said this year.",
        "Profile the buying committee for Analytics in financial services.",
      ],
      related: ["marketing-customer-signal-synthesis", "campaign-asset-production"],
    },
    {
      name: "webinar-follow-up",
      title: "Webinar and event follow-up",
      summary: "Turns a webinar or event into follow-ups: session recap, attendee questions, hot leads for sales and tailored follow-up drafts.",
      description:
        "Turns a finished webinar, Teams town hall or event session into follow-up material: a session recap, the questions attendees asked and answers, segments for follow-up, hot leads to hand to sales with context, and draft follow-up emails. Uses Work IQ to read the meeting recap and transcript, Q&A and chat, registration data and related account context in Microsoft 365. Use when asked to follow up on a webinar or event, summarise attendee questions, write the follow-up emails or hand leads to sales.",
      inputs: [
        "Webinar or event name and date. Work IQ can find the meeting.",
        "Follow-up segments, such as attended, registered but missed, or asked a question.",
        "Next step or call to action for each segment.",
      ],
      workiqValue:
        "The recording, transcript, Q&A and chat are in Teams, and account context is in sellers' mail. Work IQ pulls them together, so follow-ups answer what people actually asked and sales gets leads with context.",
      workiq: [
        { tool: "ask", use: "Summarise the session and list attendee questions from the transcript, Q&A and chat.", example: "Summarise the Analytics webinar on 12 November and list all attendee questions" },
        { tool: "retrieve", use: "Find the deck, recording link and approved answers to common questions.", example: "Analytics webinar deck and FAQ" },
        { tool: "discover", use: "Check for connected registration, marketing automation or CRM data.", example: "Connected sources for webinar registrants or leads" },
        { tool: "create_entity", use: "Optionally save follow-up drafts in the user's mailbox, only after approval.", example: "Create draft 'Thanks for joining the Analytics webinar'", approval: true },
      ],
      steps: [
        "Find the session and its recap, transcript, Q&A and chat.",
        "Write the recap and list questions with suggested answers from approved material.",
        "Group attendees into the follow-up segments the user chose.",
        "Flag hot leads, such as buying questions or pricing requests, with context for the account owner.",
        "Draft follow-up emails for each segment and offer to save them as drafts.",
      ],
      output: [
        "Session recap.",
        "Attendee questions and answers.",
        "Hot leads for sales: contact, company, signal, account owner.",
        "Draft follow-ups by segment (unsent).",
      ],
      guardrails: [
        "Respect marketing consent. Do not draft promotional follow-ups to people without opt-in, and note where consent is unknown.",
        "Do not add contacts to lists or systems. Hand-offs are proposals for the account owner.",
      ],
      examples: [
        "Write the follow-ups for yesterday's Analytics webinar.",
        "What did attendees ask in the Summit keynote Q&A?",
        "Which webinar attendees should sales call this week?",
      ],
      related: ["event-command-center", "marketing-customer-signal-synthesis"],
    },
  ],
};
