// Sales vertical. Source scenarios: the "10 scenarios across 6 functions" slide, Sales column.
// Skills with `scenario` map to a slide bullet. Skills without it are additions.

export default {
  id: "sales",
  order: 2,
  vertical: "Sales",
  plugin: "workiq-sales",
  displayName: "Work IQ Sales",
  tagline: "Win, grow and keep accounts with the customer context already in your mail, meetings and files.",
  description:
    "Sales skills for account executives, account managers, sellers, sales managers and bid teams. Builds customer-ready pitches, RFP responses, pursuit plans, account intelligence, pipeline risk reviews, QBRs, expansion plays and value cases, grounded in Microsoft 365 email, meetings, Teams, files and connected CRM data through Work IQ.",
  persona: "Account executives, account managers, sales managers, bid and proposal teams, solution specialists and customer success leads.",
  keywords: ["sales", "pipeline", "rfp", "account-management", "renewal", "crm"],
  defaultPrompts: [
    "Prep me for tomorrow's call with Contoso: who's attending, what's open and what they care about.",
    "Review my pipeline for this quarter and flag the deals at risk.",
    "Build the RFP compliance matrix for the Fabrikam tender and show the gaps.",
  ],
  skills: [
    {
      name: "customer-ready-pitch",
      scenario: "Customer-ready pitch",
      title: "Customer-ready pitch",
      summary: "Tailors a pitch or deck to one customer using their stated priorities, past conversations and proof points from similar wins.",
      description:
        "Builds a customer-ready pitch, talk track or deck outline tailored to one account. Uses Work IQ to pull the customer's stated priorities from meetings and email, approved product and pricing material from SharePoint, and case studies from similar wins in Microsoft 365. Use when a seller asks to prepare a pitch, tailor a deck, write a value proposition or talk track, or get ready for a first or executive meeting with a customer.",
      inputs: [
        "Customer name and the meeting or opportunity the pitch is for.",
        "Audience: roles of the people in the room and how senior they are.",
        "Products or solutions in scope, and any deck or template the user wants to start from.",
        "Format: deck outline, one-pager, email pitch or spoken talk track. Default: deck outline with talk track.",
      ],
      workiqValue:
        "Generic decks lose. The customer's own words about their goals and pains are in meeting recaps, emails and Teams chats with the account team. Work IQ finds them, plus the approved messaging and the closest reference win, so every slide speaks to this customer.",
      workiq: [
        { tool: "ask", use: "Find the customer's stated goals, pains and objections from meetings, email and chats.", example: "What has Contoso told us about their priorities and concerns in the last 90 days? Cite meetings and emails." },
        { tool: "retrieve", use: "Find the approved pitch deck, messaging guide and pricing sheet.", example: "Latest approved data platform pitch deck and messaging framework" },
        { tool: "retrieve", use: "Find case studies and reference wins in the same industry or use case.", example: "Customer case studies for retail inventory analytics wins" },
        { tool: "discover", use: "Check for CRM data through Copilot connectors, such as opportunity stage and products quoted.", example: "Connected sources for opportunities and accounts" },
        { tool: "fetch_blob", use: "Read the starting deck or template the user names.", example: "Open the FY27 corporate pitch template" },
      ],
      steps: [
        "Confirm the customer, audience, offer and format.",
        "Ask Work IQ for the customer's goals, pains, objections and success criteria, with the person who said each one.",
        "Find the approved messaging and pricing material. Use the latest version and note its owner and date.",
        "Pick two or three proof points from similar wins. Prefer named, approved references.",
        "Map each customer priority to a capability, a proof point and a business outcome.",
        "Draft the pitch: storyline, slide-by-slide outline, talk track and likely objections with answers.",
      ],
      output: [
        "Pitch storyline in three sentences.",
        "Priority map: customer priority, who said it, our answer, proof point, source.",
        "Slide outline with talk track.",
        "Objection handling.",
        "Open questions to confirm with the customer.",
      ],
      guardrails: [
        "Use only approved pricing, claims and references. Mark anything else as needing marketing or deal-desk approval.",
        "Do not name a reference customer externally unless a source shows they agreed to be a reference.",
      ],
      examples: [
        "Build a pitch for Contoso's CIO meeting next week on our data platform.",
        "Tailor our standard security deck for Northwind's procurement team.",
        "Write a two-minute talk track for my intro call with Fabrikam.",
      ],
      related: ["customer-call-prep", "value-case-approval", "buying-committee-map"],
    },
    {
      name: "rfp-compliance-matrix",
      scenario: "RFP compliance matrix",
      title: "RFP compliance matrix",
      summary: "Breaks an RFP into requirements and maps each one to a compliant answer, evidence and owner, with gaps flagged.",
      description:
        "Builds a compliance matrix for an RFP, RFI, RFQ or security questionnaire. Splits the tender into individual requirements, then uses Work IQ to find past answers, product documentation, certifications and subject-matter experts in Microsoft 365 for each one. Use when a bid team or seller asks to build a compliance matrix, check RFP coverage, draft RFP answers, find who can answer a requirement or list the gaps before submission.",
      inputs: [
        "The RFP document or link, and any addenda or clarifications.",
        "Submission deadline and response format required.",
        "Compliance scale. Default: Comply, Partial, Does not comply, Not applicable.",
      ],
      workiqValue:
        "Most RFP questions have been answered before, in a past bid, a security review or a product team thread. Work IQ finds those answers and the people who wrote them, so the matrix starts mostly filled and every answer has a source.",
      workiq: [
        { tool: "fetch_blob", use: "Read the RFP and its addenda.", example: "Open the Fabrikam RFP PDF in the bid team site" },
        { tool: "retrieve", use: "Find past RFP answers, the answer library, certifications and product documentation.", example: "Previous RFP answers about data residency and ISO 27001 certificate" },
        { tool: "ask", use: "Find subject-matter experts and recent decisions for requirements with no stored answer.", example: "Who has answered questions about on-premises deployment support in past bids?" },
        { tool: "ask", use: "Check for clarifications from the buyer in mail.", example: "Emails from Fabrikam procurement about the RFP clarifications" },
      ],
      steps: [
        "Split the RFP into numbered, atomic requirements. Keep the buyer's numbering and mark mandatory ones.",
        "For each requirement, retrieve the best past answer and supporting evidence. Note its date and author.",
        "Rate compliance and flag answers older than 12 months or based on a product version that has changed.",
        "For requirements with no answer, name the likely expert from Work IQ people context.",
        "List gaps, deviations and risks that need a bid or legal decision.",
        "Draft questions to experts and clarification questions to the buyer (unsent).",
      ],
      output: [
        "Coverage summary: requirements by compliance rating, mandatory gaps.",
        "Compliance matrix: ID, requirement, mandatory, rating, draft answer, evidence, owner, source.",
        "Gaps and deviations needing a decision.",
        "Draft expert requests and buyer clarifications (unsent).",
      ],
      guardrails: [
        "Never mark a requirement Comply without cited evidence. Unsupported answers are Partial at best.",
        "Flag contractual terms, liability and certifications for Legal or Security review.",
      ],
      examples: [
        "Build the compliance matrix for the Fabrikam RFP due on Friday.",
        "Which mandatory requirements in this tender can't we meet?",
        "Find our past answers on data residency for this security questionnaire.",
      ],
      related: ["proposal-pursuit-plan", "value-case-approval"],
    },
    {
      name: "proposal-pursuit-plan",
      scenario: "Proposal pursuit",
      title: "Proposal pursuit plan",
      summary: "Runs a proposal pursuit: bid/no-bid view, win themes, team, timeline and the actions to win.",
      description:
        "Plans and tracks a proposal pursuit for a large deal or tender. Uses Work IQ to collect what the customer has said, competitor mentions, internal pursuit discussions, past similar bids and the people involved across Microsoft 365. Use when a seller or bid manager asks for a pursuit plan, a bid/no-bid recommendation, win themes, a proposal timeline, pursuit team roles or the status of an active proposal.",
      inputs: [
        "Customer, opportunity and the deal size if known.",
        "Key dates: RFP release, questions deadline, submission, orals, decision.",
        "Pursuit team members, if already chosen.",
      ],
      workiqValue:
        "Pursuit knowledge is scattered across the account team's inboxes, customer meetings and old bid folders. Work IQ joins it up: what the customer values, who we compete with, what worked in similar bids and what the team has already agreed.",
      workiq: [
        { tool: "ask", use: "Summarise customer conversations, buying criteria and competitor mentions.", example: "What has Northwind said about their evaluation criteria and other vendors they are considering?" },
        { tool: "retrieve", use: "Find past bids for similar deals and their win/loss notes.", example: "Past proposals for public sector managed services and win/loss reviews" },
        { tool: "ask", use: "Find internal pursuit decisions and open actions from team meetings and Teams.", example: "Decisions and actions from the Northwind pursuit meetings this month" },
        { tool: "discover", use: "Check for opportunity data in CRM through Copilot connectors.", example: "Connected sources for opportunities" },
        { tool: "call_function", use: "Check pursuit team availability for review sessions.", example: "Free/busy for the pursuit team next week" },
      ],
      steps: [
        "Confirm the opportunity, dates and team.",
        "Score bid/no-bid on fit, relationship, competitive position, solution readiness and value, with evidence.",
        "Draft three to five win themes tied to the customer's stated criteria.",
        "Build the pursuit timeline backwards from submission, including reviews and approvals.",
        "Assign roles and actions, using decisions already recorded in meetings and chats.",
        "List risks and the actions to reduce them.",
      ],
      output: [
        "Bid/no-bid recommendation and the main reason.",
        "Win themes with customer evidence.",
        "Competitive view: competitor, mentions, strengths, our counter.",
        "Timeline and milestones.",
        "Roles, actions and owners; risks and mitigations.",
      ],
      guardrails: ["Base competitor claims on cited internal evidence or public sources. Do not speculate about competitor pricing."],
      examples: [
        "Should we bid on the Northwind managed services tender? Give me a bid/no-bid view.",
        "Build the pursuit plan and timeline for the Contoso proposal due 15 January.",
        "What are our win themes for the Fabrikam deal?",
      ],
      related: ["rfp-compliance-matrix", "buying-committee-map", "value-case-approval"],
    },
    {
      name: "weekly-account-intelligence",
      scenario: "Weekly account intelligence",
      title: "Weekly account intelligence brief",
      summary: "Summarises what happened with each account this week: customer contact, internal discussion, risks, opportunities and next steps.",
      description:
        "Produces a weekly intelligence brief for one account or a seller's whole book. Uses Work IQ to read the week's customer emails, meetings, Teams discussions, shared files and connected CRM data in Microsoft 365, then highlights changes, risks, opportunities and next steps. Use when a seller or account manager asks what happened with an account this week, for a Monday account digest, a book-of-business summary or the accounts that need attention.",
      inputs: [
        "Accounts in scope: one account, a list, or the user's whole book.",
        "Time window. Default: last 7 days.",
        "Any public news sources the host can access, if the user wants external signals.",
      ],
      workiqValue:
        "Account activity is spread across many people's mail and meetings. Work IQ reads what the user can see, so the brief catches the support escalation, the champion's out-of-office or the new stakeholder before the next call.",
      workiq: [
        { tool: "ask", use: "Summarise customer interactions and internal discussion per account for the week.", example: "What happened with Contoso this week? Include emails, meetings and Teams messages, with citations." },
        { tool: "ask", use: "Find risk and opportunity signals: escalations, new stakeholders, budget or project mentions.", example: "Any escalations, new contacts or budget changes mentioned for my accounts since Monday?" },
        { tool: "retrieve", use: "Find files the customer shared or that were updated for the account.", example: "Documents shared by or about Contoso in the last 7 days" },
        { tool: "discover", use: "Find connected CRM or support data for opportunity and case changes.", example: "Copilot connectors with opportunity or support case data" },
      ],
      steps: [
        "Confirm the accounts and window.",
        "For each account, collect customer touchpoints, internal discussion and file activity with Work IQ.",
        "Add CRM or support changes if a connector is available. Say when one is not.",
        "Classify signals: risk, opportunity, relationship change, commitment made, nothing new.",
        "Rank accounts by what needs action this week.",
        "Suggest next steps and draft any follow-ups for review (unsent).",
      ],
      output: [
        "Top accounts needing attention and why.",
        "Per-account summary: touchpoints, key changes, risks, opportunities, next steps, sources.",
        "Commitments we made and their due dates.",
        "Accounts with no contact in the window.",
      ],
      guardrails: [
        "Report \"no activity found\" honestly. Do not fill quiet weeks with filler.",
        "Keep internal and public sources visibly separate, and never paste internal content into web searches.",
      ],
      examples: [
        "Give me my Monday brief on my top ten accounts.",
        "What happened with Contoso this week?",
        "Which of my accounts have gone quiet in the last two weeks?",
      ],
      related: ["pipeline-risk-review", "buying-committee-map", "customer-call-prep"],
    },
    {
      name: "buying-committee-map",
      scenario: "Buying-committee engagement",
      title: "Buying-committee engagement map",
      summary: "Maps the customer's buying committee, how engaged each person is, and who on our side covers them.",
      description:
        "Maps the buying committee for an opportunity: decision maker, economic buyer, champion, influencers, blockers and procurement. Uses Work IQ to measure engagement from email, meetings and Teams in Microsoft 365, find who on our team talks to each person, and spot gaps in coverage. Use when a seller asks who the decision makers are, for a stakeholder or power map, how engaged a customer contact is, multi-threading gaps or an engagement plan.",
      inputs: [
        "Customer and opportunity.",
        "Known contacts and roles, if the user has them.",
        "Time window for engagement. Default: last 90 days.",
      ],
      workiqValue:
        "Engagement is measurable from real interactions. Work IQ shows who attended meetings, who replied and how recently, and which colleague owns each relationship, so the map is evidence-based rather than a guess.",
      workiq: [
        { tool: "ask", use: "Identify customer contacts involved in the deal and their roles and stances.", example: "Which Contoso people have been involved in the data platform evaluation and what have they said?" },
        { tool: "call_function", use: "Search mail and meetings for interactions with each contact.", example: "/search/query for meetings with attendees from contoso.com in the last 90 days" },
        { tool: "ask", use: "Find which internal colleagues have relationships with each contact.", example: "Who at our company has met or emailed Contoso's CFO this year?" },
        { tool: "discover", use: "Check for CRM contact roles through Copilot connectors.", example: "Connected sources with opportunity contact roles" },
      ],
      steps: [
        "List the committee members found in Work IQ and from the user. Assign a role to each.",
        "For each person, record last contact, interaction count, sentiment and stance, with sources.",
        "Score engagement: strong, warm, cold or none.",
        "Map internal coverage: who on our team owns each relationship.",
        "Flag gaps: no champion, single-threaded deals, cold decision makers, missing procurement or security contacts.",
        "Propose an engagement plan with actions, owners and suggested meetings.",
      ],
      output: [
        "Committee health in one line: strong, at risk or single-threaded.",
        "Stakeholder map: person, title, role, stance, engagement, last contact, our owner, sources.",
        "Coverage gaps.",
        "Engagement plan with actions and owners.",
      ],
      guardrails: [
        "Describe stances from cited behaviour and statements only. Do not profile people personally.",
        "Do not record personal data unrelated to the deal.",
      ],
      examples: [
        "Who's on the buying committee for the Contoso deal and how engaged are they?",
        "Are we single-threaded on Northwind?",
        "Build an engagement plan to reach Fabrikam's CFO before the decision.",
      ],
      related: ["pipeline-risk-review", "proposal-pursuit-plan", "customer-call-prep"],
    },
    {
      name: "pipeline-risk-review",
      scenario: "Pipeline risk reviews",
      title: "Pipeline risk review",
      summary: "Tests each open deal against the evidence in mail and meetings and flags the ones whose stage or close date is not supported.",
      description:
        "Reviews a seller's or team's pipeline for risk. Compares each deal's stage, amount and close date with the real evidence in Microsoft 365 through Work IQ: last customer contact, next meeting booked, decision process, champion activity and competitor mentions. Use when a sales manager or seller asks for a pipeline review, forecast call prep, deals at risk, commit versus upside, slipped deals or a deal inspection.",
      inputs: [
        "The pipeline: a CRM export, forecast file or list of deals with stage, amount and close date. Work IQ can find it if a CRM connector exists.",
        "Period: quarter or month in scope.",
        "Qualification method used by the team, such as MEDDICC or BANT. Default: a simple evidence checklist.",
      ],
      workiqValue:
        "CRM stages are often optimistic. Work IQ checks them against what actually happened: when the customer last replied, whether a meeting is booked, whether procurement is involved. That turns a forecast call into a review of evidence.",
      workiq: [
        { tool: "discover", use: "Find CRM opportunity data through Copilot connectors.", example: "Connected sources for opportunities and forecast" },
        { tool: "retrieve", use: "Find the forecast file or pipeline export.", example: "Q3 commit forecast workbook for the West region" },
        { tool: "ask", use: "Check each deal's recent customer engagement and decision progress.", example: "When did Northwind last reply about the renewal, and is a decision meeting scheduled?" },
        { tool: "ask", use: "Find risk signals: competitor mentions, budget freezes, champion leaving, legal delays.", example: "Any mentions of budget freeze, competitors or legal delays on my Q3 deals?" },
      ],
      steps: [
        "Load the pipeline and filter to the period.",
        "For each deal, gather evidence: last two-way contact, next meeting, decision maker engaged, paper process started, competitor activity.",
        "Check the evidence against the stage and close date. Flag mismatches.",
        "Rate each deal: on track, at risk or likely to slip, with the reason and source.",
        "Suggest the next best action for each at-risk deal.",
        "Summarise commit, best case and evidence-adjusted totals.",
      ],
      output: [
        "Pipeline summary: total, commit, at risk and evidence-adjusted forecast.",
        "Deal table: deal, stage, amount, close date, last contact, next step, rating, reason, source.",
        "Deals to inspect on the forecast call, with questions to ask.",
        "Suggested actions and owners.",
      ],
      guardrails: [
        "Do not change CRM stages, amounts or dates. Propose changes for the seller to make.",
        "A missing email is not proof of no contact. Say when evidence may sit outside Microsoft 365.",
      ],
      examples: [
        "Review my Q3 pipeline and tell me which deals are at risk.",
        "Prep me for Thursday's forecast call with the West team.",
        "Which commit deals have no customer meeting booked before close?",
      ],
      related: ["buying-committee-map", "weekly-account-intelligence", "deal-win-loss-review"],
    },
    {
      name: "qbr-renewal-review",
      scenario: "QBR and renewal review",
      title: "QBR and renewal review",
      summary: "Prepares a quarterly business review or renewal review with outcomes delivered, issues, health and the renewal position.",
      description:
        "Prepares a quarterly business review (QBR) or renewal review for a customer. Uses Work IQ to gather outcomes delivered, adoption and usage reports, support escalations, commitments made, stakeholder sentiment and contract terms from Microsoft 365 and connected data. Use when an account manager or customer success lead asks to prepare a QBR, an executive business review, a renewal risk review, an account health check or a renewal negotiation plan.",
      inputs: [
        "Customer and the review period.",
        "Contract or subscription details: renewal date, term, value. Work IQ can find the contract.",
        "Usage or adoption data if it lives outside Microsoft 365.",
        "QBR template, if the team has one.",
      ],
      workiqValue:
        "A good QBR proves value with facts. Work IQ finds the success stories, the escalations and the promises made in past QBRs, so the review is honest and the renewal risk is spotted early.",
      workiq: [
        { tool: "retrieve", use: "Find the contract, last QBR deck and the QBR template.", example: "Contoso subscription agreement and Q2 QBR deck" },
        { tool: "ask", use: "Summarise outcomes, wins and commitments made since the last QBR.", example: "What outcomes did Contoso achieve with us since July, and what did we promise at the last QBR?" },
        { tool: "ask", use: "Find escalations, complaints and sentiment from customer stakeholders.", example: "Escalations or complaints from Contoso this quarter and how they were resolved" },
        { tool: "discover", use: "Find support case or usage data through Copilot connectors.", example: "Connected sources for support cases or product usage" },
      ],
      steps: [
        "Confirm the customer, period and renewal facts.",
        "Check last QBR's commitments and mark each delivered, in progress or missed.",
        "Collect outcomes and value delivered with evidence.",
        "Collect issues and escalations with status and resolution.",
        "Score account health and renewal risk from engagement, sentiment, issues and usage.",
        "Draft the QBR outline and the internal renewal plan: risks, asks, negotiation levers and next steps.",
      ],
      output: [
        "Account health and renewal risk with the main reasons.",
        "Commitments from the last QBR and their status.",
        "Outcomes delivered, with sources.",
        "Issues and escalations.",
        "Customer-facing QBR outline.",
        "Internal renewal plan (not for the customer).",
      ],
      guardrails: [
        "Keep the customer-facing outline separate from internal risk and negotiation notes.",
        "Do not quote discounts or renewal pricing without deal-desk approval.",
      ],
      examples: [
        "Prepare the Q3 QBR for Contoso.",
        "How risky is the Northwind renewal in February?",
        "What did we promise Fabrikam at the last business review and did we deliver?",
      ],
      related: ["expansion-upsell-plays", "weekly-account-intelligence", "sales-customer-onboarding"],
    },
    {
      name: "expansion-upsell-plays",
      scenario: "Expansion and upsell",
      title: "Expansion and upsell plays",
      summary: "Finds expansion and upsell opportunities in an account from needs the customer has already raised, and plans the play.",
      description:
        "Identifies expansion, upsell and cross-sell opportunities in an existing account. Uses Work IQ to find needs, new projects, new teams, pain points and buying signals the customer mentioned in meetings, emails and Teams, and compares them with what they already own. Use when a seller or account manager asks for whitespace analysis, upsell or cross-sell ideas, expansion opportunities, account growth plans or the next product to propose.",
      inputs: [
        "Customer and products or services they already own.",
        "Our product or solution catalogue in scope.",
        "Growth target for the account, if one exists.",
      ],
      workiqValue:
        "The best expansion leads are needs the customer has already voiced: a new region launch in a QBR, a pain raised in a support call, a project in a shared roadmap. Work IQ finds them across the account team's work, with who said what and when.",
      workiq: [
        { tool: "ask", use: "Find needs, projects, pains and buying signals the customer has mentioned.", example: "What new projects, teams or problems has Contoso mentioned to us this year?" },
        { tool: "retrieve", use: "Find the account plan, product catalogue and the customer's shared roadmaps.", example: "Contoso account plan FY27 and our product bundle catalogue" },
        { tool: "discover", use: "Find installed base, licence or usage data through Copilot connectors.", example: "Connected sources for customer assets or subscriptions" },
        { tool: "ask", use: "Find similar customers who expanded and what triggered it.", example: "Which retail customers added the analytics module last year and why?" },
      ],
      steps: [
        "List what the customer owns and the whitespace against our catalogue.",
        "Collect voiced needs and signals with Work IQ, each with a source.",
        "Match signals to products. Score each opportunity on fit, timing, value and access to a buyer.",
        "Find a comparable customer story for the top opportunities.",
        "Draft a play for each top opportunity: buyer, message, proof point, next step and owner.",
      ],
      output: [
        "Top three expansion opportunities and the reason for each.",
        "Whitespace table: product, owned, signal, source, fit, timing, estimated value.",
        "Plays with buyer, message, proof point and next step.",
        "Draft outreach for review (unsent).",
      ],
      guardrails: ["Mark estimated values as estimates and show how they were calculated."],
      examples: [
        "Where can we grow in the Contoso account next year?",
        "Find upsell signals across my accounts from the last quarter.",
        "Build an expansion play to sell the security add-on to Northwind.",
      ],
      related: ["qbr-renewal-review", "customer-ready-pitch", "weekly-account-intelligence"],
    },
    {
      name: "sales-customer-onboarding",
      scenario: "Customer onboarding",
      title: "Customer onboarding handover",
      summary: "Hands a newly won customer from sales to delivery with everything promised, everyone involved and a first-90-days plan.",
      description:
        "Prepares the sales-to-delivery handover and onboarding plan for a newly won customer. Uses Work IQ to collect what was sold and promised, success criteria, stakeholders, technical details and open risks from the deal's email, meetings, Teams and files in Microsoft 365. Use when a seller or customer success manager asks for an onboarding plan, a handover document, a kickoff agenda, a first-90-days plan or what was promised to a new customer.",
      inputs: [
        "Customer and the deal that closed.",
        "Signed order form or contract, if the user has it. Work IQ can find it.",
        "Delivery or customer success team who will receive the handover.",
      ],
      workiqValue:
        "Onboarding fails when promises made during the sale are lost at handover. Work IQ finds every commitment, success criterion and stakeholder from the sales cycle, so delivery starts with the full story.",
      workiq: [
        { tool: "retrieve", use: "Find the signed order form, SOW, proposal and solution design.", example: "Contoso signed order form and statement of work" },
        { tool: "ask", use: "Find commitments, success criteria and special terms promised during the sale.", example: "What did we promise Contoso during the sales cycle about timelines, features or support?" },
        { tool: "ask", use: "Identify customer stakeholders and their roles in the rollout.", example: "Who at Contoso is responsible for the rollout, IT and security?" },
        { tool: "call_function", use: "Find kickoff slots across internal and customer attendees.", example: "Free/busy for the delivery lead and account team in the next two weeks" },
        { tool: "create_entity", use: "Optionally create a draft kickoff meeting or handover document, only after approval.", example: "Create a draft 'Contoso kickoff' meeting invite", approval: true },
      ],
      steps: [
        "Confirm the customer, deal and receiving team.",
        "Extract the scope, terms, dates and success criteria from the signed documents.",
        "Collect every commitment and expectation set during the sale, with who made it and when.",
        "List stakeholders on both sides and their roles.",
        "Flag risks: promises outside the contract, technical blockers, unhappy stakeholders.",
        "Draft the handover document, kickoff agenda and first-90-days plan. Offer to create a draft invite only after approval.",
      ],
      output: [
        "Handover summary: what was sold, why the customer bought and what success looks like.",
        "Commitments register: commitment, made by, date, in contract (yes or no), source.",
        "Stakeholder list for both sides.",
        "Risks and open items.",
        "Kickoff agenda and first-90-days plan.",
      ],
      guardrails: ["Flag any commitment that is not in the contract for the account owner and delivery lead to resolve before kickoff."],
      examples: [
        "Build the handover for Contoso so delivery can kick off next week.",
        "What did we promise Northwind during the sale that isn't in the SOW?",
        "Draft a kickoff agenda and 90-day plan for Fabrikam.",
      ],
      related: ["qbr-renewal-review", "sales-meeting-follow-up"],
    },
    {
      name: "value-case-approval",
      scenario: "Value case approval",
      title: "Value case and deal approval",
      summary: "Builds a quantified value case for the customer and the internal deal approval pack, with every assumption sourced.",
      description:
        "Builds a business value case or ROI model for a customer and prepares the internal deal approval request for discounts, non-standard terms or investment. Uses Work IQ to find the customer's own numbers and goals from meetings and email, comparable value cases, pricing policy and approval rules in Microsoft 365. Use when a seller asks for an ROI or business case, a value case, discount approval, deal desk submission or justification for non-standard terms.",
      inputs: [
        "Customer, opportunity, products and proposed price.",
        "Customer baseline figures (costs, volumes, time spent), if known. Work IQ can find what the customer shared.",
        "What needs approval: discount, payment terms, free services, other non-standard terms.",
      ],
      workiqValue:
        "Value cases are credible when they use the customer's own numbers. Work IQ finds the baselines the customer shared in workshops and emails, plus the pricing policy and past approvals for similar deals, so both the customer and the deal desk can trust the case.",
      workiq: [
        { tool: "ask", use: "Find baseline figures, goals and pains the customer has quantified.", example: "What numbers has Contoso shared about their current inventory costs and stock-outs?" },
        { tool: "retrieve", use: "Find value case templates, benchmarks and comparable business cases.", example: "Retail analytics ROI model template and value cases from similar customers" },
        { tool: "retrieve", use: "Find the pricing and discount policy and the approval matrix.", example: "FY27 discount approval matrix and deal desk guidelines" },
        { tool: "ask", use: "Find precedents: similar discounts or terms approved before.", example: "Have we approved 25% discounts on three-year retail deals this year?" },
      ],
      steps: [
        "Confirm the deal, price and what needs approval.",
        "Collect the customer's baseline and goals with sources. Mark any figure that is our estimate.",
        "Build the value model: benefits, costs, payback, ROI and NPV, showing each formula and assumption.",
        "Run a conservative and an expected case.",
        "Check the requested terms against policy and identify the approver from the approval matrix.",
        "Draft the customer-facing value summary and the internal approval request with precedents.",
      ],
      output: [
        "Value headline: payback, ROI and the three biggest benefits.",
        "Assumptions table: assumption, value, source (customer, benchmark or estimate).",
        "Value model with conservative and expected cases.",
        "Approval request: terms requested, policy limit, approver, justification, precedents.",
        "Customer-facing value summary draft.",
      ],
      guardrails: [
        "Never present an estimate as a customer-confirmed figure. Label the source of every number.",
        "Do not promise pricing or terms to the customer before approval.",
      ],
      examples: [
        "Build an ROI case for Contoso using the numbers they gave us in the workshop.",
        "Prepare the deal desk request for a 22% discount on the Northwind renewal.",
        "Is a 60-day payment term within policy, and who needs to approve it?",
      ],
      related: ["customer-ready-pitch", "proposal-pursuit-plan", "rfp-compliance-matrix"],
    },
    {
      name: "customer-call-prep",
      title: "Customer call prep",
      summary: "Briefs a seller before a customer meeting: attendees, history, open items, goals for the call and questions to ask.",
      description:
        "Prepares a pre-call brief for an upcoming customer meeting. Uses Work IQ to read the calendar event, attendees, recent emails and Teams threads, past meeting notes, open commitments and shared files in Microsoft 365. Use when a seller asks to prep for a call, get ready for a customer meeting, brief them on attendees, find what is open with a customer or plan questions for a discovery or executive meeting.",
      inputs: [
        "The meeting: name, time or customer. Default: the next customer meeting on the user's calendar.",
        "Goal for the meeting, if the user has one.",
      ],
      workiqValue:
        "Everything a seller needs before a call is already in Microsoft 365: the invite, who is coming, what was said last time and what we still owe them. Work IQ pulls it into one page in seconds.",
      workiq: [
        { tool: "fetch", use: "Read the meeting invite, attendees and agenda.", example: "/me/events/{id}" },
        { tool: "ask", use: "Summarise recent interactions and open items with this customer.", example: "Summarise my last three interactions with Contoso and anything we still owe them." },
        { tool: "ask", use: "Brief on each attendee: role, past interactions and stated interests.", example: "Who is Jane Doe at Contoso and what has she raised with us before?" },
        { tool: "retrieve", use: "Find files shared for or since the last meeting.", example: "Documents attached to or shared after the last Contoso meeting" },
      ],
      steps: [
        "Identify the meeting and read the invite and attendee list.",
        "Brief each external attendee and note which colleagues know them.",
        "Summarise the history: last meetings, decisions, open questions and commitments with due dates.",
        "Note recent signals: escalations, new projects, news the account team shared.",
        "Propose call goals, an agenda, questions to ask and likely objections.",
      ],
      output: [
        "Meeting at a glance: time, attendees, purpose.",
        "Attendee briefs.",
        "History and open commitments.",
        "Recent signals.",
        "Goals, agenda, questions to ask and objections to expect.",
      ],
      examples: [
        "Prep me for my 2pm with Contoso.",
        "Who's coming to tomorrow's Northwind meeting and what do they care about?",
        "What's still open with Fabrikam before our call on Friday?",
      ],
      related: ["sales-meeting-follow-up", "buying-committee-map", "customer-ready-pitch"],
    },
    {
      name: "sales-meeting-follow-up",
      title: "Sales meeting follow-up",
      summary: "Turns a customer meeting into a recap, action list, follow-up email draft and suggested CRM notes.",
      description:
        "Creates the follow-up after a customer meeting: a recap of what was discussed, decisions, actions with owners and dates, a draft follow-up email to the customer and suggested CRM notes and next steps. Uses Work IQ to read the meeting recap, transcript or notes, chat and related emails in Microsoft 365. Use when a seller asks to follow up a call, write a meeting recap, draft a thank-you or next-steps email, or capture CRM notes from a meeting.",
      inputs: [
        "The meeting. Default: the user's most recent customer meeting.",
        "Tone and anything to add or leave out of the customer email.",
      ],
      workiqValue:
        "Work IQ reads the actual meeting recap, transcript and chat, so actions and decisions are captured as they were said, with owners, instead of from memory.",
      workiq: [
        { tool: "ask", use: "Summarise the meeting: decisions, actions, owners, dates, concerns raised.", example: "Summarise today's Contoso meeting with decisions and action items, citing the recap or transcript." },
        { tool: "fetch", use: "Read the event for attendees and any linked notes.", example: "/me/events/{id}" },
        { tool: "retrieve", use: "Find files presented or shared in the meeting.", example: "Deck presented in the Contoso architecture review" },
        { tool: "create_entity", use: "Create a draft follow-up email in the user's Drafts folder, only after approval.", example: "Draft email to Contoso attendees: 'Next steps from today's session'", approval: true },
      ],
      steps: [
        "Identify the meeting and confirm a recap, transcript or notes exist. If not, ask the user for notes.",
        "Extract decisions, actions with owner and date, questions and concerns.",
        "Separate customer actions from our actions.",
        "Draft the customer follow-up email: thanks, summary, agreed next steps, open questions.",
        "Draft CRM notes and suggested next step and date for the user to enter.",
        "Offer to save the email as a draft. Create it only after approval; never send.",
      ],
      output: [
        "Meeting recap.",
        "Action table: action, owner, side (customer or us), due date, source.",
        "Draft customer email.",
        "Suggested CRM notes and next step (for the user to enter).",
      ],
      guardrails: [
        "Do not include internal-only discussion, pricing or deal strategy in the customer email.",
        "CRM notes are suggestions only; this skill does not update the CRM.",
      ],
      examples: [
        "Write the follow-up from my Contoso call this morning.",
        "Draft a next-steps email to Northwind after today's demo.",
        "Give me CRM notes and actions from the Fabrikam meeting.",
      ],
      related: ["customer-call-prep", "sales-customer-onboarding", "pipeline-risk-review"],
    },
    {
      name: "deal-win-loss-review",
      title: "Deal win/loss review",
      summary: "Explains why a deal was won or lost from the evidence, and finds patterns across many deals.",
      description:
        "Runs a win/loss review for one closed deal or a set of deals. Uses Work IQ to rebuild the deal timeline from Microsoft 365 email, meetings, Teams and files: customer feedback, competitor mentions, pricing discussions, stakeholder changes and decision reasons. Use when a seller or sales leader asks why a deal was lost or won, for a post-mortem, a win/loss analysis, competitive loss patterns or lessons for the next pursuit.",
      inputs: [
        "Deal or list of deals, with outcome (won, lost, no decision).",
        "Period, if reviewing patterns across many deals.",
      ],
      workiqValue:
        "Memory of why a deal was lost fades fast and is often wrong. Work IQ rebuilds the timeline from what customers and the team actually wrote and said, so the lessons rest on evidence.",
      workiq: [
        { tool: "ask", use: "Rebuild the deal timeline and find the customer's stated decision reasons.", example: "Timeline of the Northwind deal and what they said about why they chose another vendor" },
        { tool: "ask", use: "Find competitor mentions, pricing pushback and stakeholder changes.", example: "Mentions of competitors and price objections in the Northwind deal" },
        { tool: "retrieve", use: "Find the proposal, final pricing and any debrief notes.", example: "Northwind final proposal and loss debrief notes" },
        { tool: "discover", use: "Find closed opportunity data through Copilot connectors for pattern analysis.", example: "Connected sources for closed opportunities" },
      ],
      steps: [
        "Confirm the deals and outcomes.",
        "Rebuild each timeline: first contact, key meetings, proposal, objections, decision.",
        "Collect decision reasons. Rank the customer's stated reasons above internal opinion.",
        "Classify factors: product fit, price, relationship, competitor, timing, process.",
        "For multiple deals, find patterns by factor, competitor, segment and stage lost.",
        "Write lessons and specific changes for future pursuits.",
      ],
      output: [
        "Outcome and the main reasons, in one paragraph.",
        "Deal timeline with turning points and sources.",
        "Factor analysis: factor, evidence, impact.",
        "Patterns across deals (if more than one).",
        "Lessons and recommended changes.",
      ],
      guardrails: ["Focus on causes and process, not blame. Do not single out individuals."],
      examples: [
        "Why did we lose Northwind?",
        "Run a win/loss review on our Q3 losses to the same competitor.",
        "What did we do right on the Contoso win that we should repeat?",
      ],
      related: ["pipeline-risk-review", "proposal-pursuit-plan"],
    },
  ],
};
