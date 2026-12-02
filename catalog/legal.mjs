// Legal vertical. Source scenarios: the "10 scenarios across 6 functions" slide, Legal column.
// Skills with `scenario` map to a slide bullet. Skills without it are additions.
// The last slide bullet is cut off after "Regulatory gaps"; it is kept verbatim as the scenario.

export default {
  id: "legal",
  order: 4,
  vertical: "Legal",
  plugin: "workiq-legal",
  displayName: "Work IQ Legal",
  tagline: "Review, draft, verify and track contracts and matters with the precedent and history already in Microsoft 365.",
  description:
    "Legal skills for in-house counsel, contract managers, legal operations and litigation teams. Reviews contracts against the playbook, drafts from precedent, extracts key terms, tracks obligations, proposes redlines, verifies final drafts, builds case chronologies and finds regulatory gaps, grounded in Microsoft 365 email, meetings, Teams, Word documents and SharePoint through Work IQ. Every output is a draft for a qualified lawyer to review.",
  persona: "In-house counsel, contract managers, legal operations, paralegals, litigation and compliance teams.",
  keywords: ["legal", "contracts", "clm", "litigation", "compliance", "privacy"],
  defaultPrompts: [
    "Review the Contoso MSA against our playbook and list every deviation with a fallback position.",
    "Build a chronology of the Fabrikam dispute from emails, meetings and documents since January.",
    "List every obligation and notice deadline in our top 20 supplier contracts for the next 90 days.",
  ],
  skills: [
    {
      name: "contract-playbook-review",
      scenario: "Playbook contract review",
      title: "Playbook contract review",
      summary: "Reviews a third-party contract against the organisation's playbook and flags each deviation with the approved fallback.",
      description:
        "Reviews an incoming or counterparty contract clause by clause against the organisation's negotiation playbook. Uses Work IQ to find the current playbook, clause library, prior deals with the same counterparty and the negotiation history in Microsoft 365 email, Teams and SharePoint. Use when counsel or a contract manager asks to review a contract against the playbook, mark up third-party paper, find non-standard terms, or prepare an issues list for negotiation.",
      inputs: [
        "The contract to review: a Word document link, SharePoint file or attachment.",
        "Contract type and our side (customer, supplier, licensor, licensee).",
        "Which playbook applies. Work IQ can find it if the user names the contract type.",
        "Deal context: value, risk tier, business owner, deadline.",
      ],
      workiqValue:
        "The playbook lives on SharePoint, but the real limits live in past deals: what we conceded to this counterparty last time, which fallbacks the GC approved by email, and what the business owner promised in a meeting. Work IQ brings that history into the review so positions are consistent and defensible.",
      workiq: [
        { tool: "retrieve", use: "Find the current playbook, clause library and approval matrix for the contract type.", example: "Customer MSA negotiation playbook and clause library, latest version" },
        { tool: "fetch_blob", use: "Read the contract under review and the playbook document.", example: "Open 'Contoso MSA v3 (their paper).docx'" },
        { tool: "ask", use: "Find what was agreed with this counterparty before and any approved exceptions.", example: "What liability cap and indemnity terms did we accept with Contoso in past agreements? Cite the signed contracts and approval emails." },
        { tool: "ask", use: "Find business context and commitments from the negotiation threads.", example: "What has the account team told Contoso about data residency in emails or meetings this quarter?" },
      ],
      steps: [
        "Confirm the contract type, our side and the playbook version. Say which version and date you used.",
        "Split the contract into clauses and map each to the playbook position: preferred, acceptable fallback, needs escalation or walk-away.",
        "For each deviation, check Work IQ for precedent: past deals with this counterparty, approved exceptions and who approved them.",
        "Rate each issue High, Medium or Low on risk, and note the approval level needed.",
        "Propose a response for each issue: accept, counter with the playbook fallback, or escalate. Quote the fallback language.",
        "Build the issues list in negotiation order and flag clauses the playbook does not cover.",
      ],
      output: [
        "Summary: overall risk, number of issues by rating, and escalations needed.",
        "Issues list: clause, their text, playbook position, deviation, risk, proposed response, precedent.",
        "Clauses not covered by the playbook.",
        "Approvals needed and from whom.",
      ],
      guardrails: [
        "This is not legal advice. A qualified lawyer must review the issues list before it is shared with the counterparty.",
        "Do not edit the contract. Proposed language goes in the issues list; use `contract-redline-editing` for redlines.",
        "Do not reveal internal playbook positions, fallbacks or precedent from other counterparties in anything meant for the counterparty.",
      ],
      examples: [
        "Review the Contoso MSA against our customer playbook.",
        "What in this supplier DPA is outside our playbook, and what are our fallbacks?",
        "Prepare an issues list for tomorrow's negotiation call on the Northwind licence.",
      ],
      related: ["contract-redline-editing", "playbook-from-precedents", "draft-from-precedent"],
    },
    {
      name: "draft-from-precedent",
      scenario: "Draft from precedent",
      title: "Draft from precedent",
      summary: "Drafts a new agreement or clause from the closest approved precedent and adapts it to the deal facts.",
      description:
        "Drafts a new contract, amendment or clause by finding the closest approved precedent in SharePoint and OneDrive through Work IQ, then adapting it to the deal facts from the request email, term sheet or meeting notes. Use when counsel asks to draft from precedent, start a new agreement from our last one, reuse a clause, prepare a first draft or produce an amendment.",
      inputs: [
        "What to draft: agreement type, amendment or clause.",
        "Deal facts: parties, term, price, scope, governing law, special terms. Work IQ can pull them from a term sheet or request email.",
        "Preferred precedent, if the user has one; otherwise Work IQ searches for candidates.",
      ],
      workiqValue:
        "The best starting point is usually a recently signed deal of the same type, not the template. Work IQ finds signed precedents, their final versions and the email that explains why a clause was changed, so the new draft starts from tested language.",
      workiq: [
        { tool: "retrieve", use: "Find templates and signed precedents of the same type, jurisdiction and size.", example: "Signed reseller agreements governed by English law from the last two years" },
        { tool: "fetch", use: "Check a candidate's metadata and version history to confirm it is the final, signed version.", example: "/drives/{drive-id}/items/{item-id}/versions" },
        { tool: "fetch_blob", use: "Read the chosen precedent and the term sheet.", example: "Open 'Northwind reseller agreement - executed.docx'" },
        { tool: "ask", use: "Find the deal facts and any special terms agreed so far.", example: "What term, pricing and exclusivity did we agree with Tailspin in emails and meetings this month?" },
        { tool: "create_entity", use: "Optionally save the draft as a new Word document in the user's OneDrive, only after approval.", example: "Create 'Tailspin reseller agreement - draft v0.1.docx'", approval: true },
      ],
      steps: [
        "Confirm the document type and gather the deal facts. List any facts still missing.",
        "Find up to three candidate precedents. Compare type, jurisdiction, date, value and how far they were negotiated.",
        "Recommend one precedent and explain why. Confirm it is the executed or approved version.",
        "Adapt the precedent: replace party details and commercial terms, and remove deal-specific concessions that should not carry over.",
        "Mark every change from the precedent and every placeholder still to fill.",
        "Offer to save the draft as a new document in the user's own folder. Create it only after approval.",
      ],
      output: [
        "Precedent chosen and why, with alternatives considered.",
        "Draft text, with changes from the precedent marked and placeholders in [square brackets].",
        "Concessions in the precedent that were removed or kept, and why.",
        "Missing facts and questions for the business owner.",
      ],
      guardrails: [
        "This is a first draft, not legal advice. A qualified lawyer must review it before it is sent.",
        "Remove the other party's names, prices and confidential terms from the precedent. Never carry one counterparty's confidential information into another's draft.",
        "Never overwrite the precedent or template. Always work in a new document.",
      ],
      examples: [
        "Draft a reseller agreement for Tailspin from our latest signed reseller deal.",
        "Give me a limitation of liability clause like the one we agreed with Contoso, but with a 2x cap.",
        "Prepare the first amendment to the Fabrikam services agreement to extend the term by a year.",
      ],
      related: ["contract-playbook-review", "final-draft-verification"],
    },
    {
      name: "contract-key-terms-extraction",
      scenario: "Portfolio key terms extraction",
      title: "Portfolio key terms extraction",
      summary: "Extracts key terms from a portfolio of contracts into one comparable table, with a link back to each clause.",
      description:
        "Extracts key terms across a portfolio of contracts, such as parties, term, renewal, notice period, termination rights, liability cap, governing law, assignment, change of control, data protection and pricing, into one table. Uses Work IQ to find the contracts in SharePoint and OneDrive and to read each one. Use when asked to abstract contracts, build a contract register, answer portfolio questions like which contracts have change of control clauses, or support due diligence.",
      inputs: [
        "The portfolio: a SharePoint library, folder, list of counterparties or contract type.",
        "Terms to extract. Default: parties, effective date, term, renewal, notice period, termination, liability cap, governing law, assignment, change of control, data protection.",
        "The question driving the review, if any (for example, an acquisition or a regulatory change).",
      ],
      workiqValue:
        "Portfolios are scattered across team sites, inboxes and personal OneDrives, often with amendments filed separately. Work IQ finds the executed versions and their amendments together, so the extracted terms reflect the contract as amended.",
      workiq: [
        { tool: "retrieve", use: "Find the contracts and amendments in scope.", example: "Executed supplier agreements and amendments in the Procurement Contracts library" },
        { tool: "call_function", use: "Run a file search when the portfolio is spread across sites.", example: "/search/query for documents titled 'agreement' or 'amendment' with Fabrikam" },
        { tool: "fetch_blob", use: "Read each contract and amendment.", example: "Open 'Fabrikam MSA - signed.pdf'" },
        { tool: "ask", use: "Check whether later emails record side letters or waivers that change a term.", example: "Any side letters or waivers agreed with Fabrikam after the MSA was signed?" },
      ],
      steps: [
        "List the contracts in scope and pair each with its amendments. Flag files that look like drafts, not executed versions.",
        "Extract each term with the clause reference and a short quote.",
        "Apply amendments in date order so each term shows the current position.",
        "Mark terms that are absent, ambiguous or unreadable instead of guessing.",
        "Answer the user's portfolio question with counts and the contracts concerned.",
      ],
      output: [
        "Summary: contracts reviewed, terms extracted, contracts with gaps or unreadable files.",
        "Key terms table: contract, term, value, clause reference, amended by, confidence.",
        "Answer to the portfolio question, with the contracts concerned.",
        "Contracts missing, unsigned or needing manual review.",
      ],
      guardrails: [
        "Quote the clause for every extracted term. A summary of a clause is not a substitute for its text.",
        "Mark low-confidence extractions (scanned files, unclear drafting) for human review.",
        "This is an abstract, not legal advice. Interpretation of ambiguous clauses is for a qualified lawyer.",
      ],
      examples: [
        "Extract the renewal and termination terms from all our SaaS supplier contracts.",
        "Which of our customer contracts have a change of control clause?",
        "Build a key terms register for the contracts in the Acquisition data room folder.",
      ],
      related: ["obligations-deadline-tracker", "contract-relationship-map"],
    },
    {
      name: "playbook-from-precedents",
      scenario: "Playbook from precedents",
      title: "Playbook from precedents",
      summary: "Builds or refreshes a negotiation playbook from the positions actually taken in signed deals and approval emails.",
      description:
        "Builds a new contract playbook, or refreshes an existing one, from precedent: the positions taken in signed agreements, the fallbacks counsel approved by email and Teams, and the escalations that went to the GC. Uses Work IQ to find the signed contracts and the negotiation history in Microsoft 365. Use when legal asks to create a playbook, update standard positions, find out what we usually accept on a clause, or document fallbacks.",
      inputs: [
        "Contract type and our side.",
        "The precedent set: a SharePoint library, a date range or a list of deals. Default: signed deals of that type in the last 24 months.",
        "The existing playbook, if any.",
        "Clauses to cover. Default: the clauses in the existing playbook or the standard template.",
      ],
      workiqValue:
        "What a team really accepts is recorded in signed contracts and in the email where someone approved a fallback. Work IQ connects the two, so the playbook reflects actual practice, approval levels and the reasons behind exceptions.",
      workiq: [
        { tool: "retrieve", use: "Find signed precedents, the template and the current playbook.", example: "Signed data processing agreements from 2025 and 2026 and the current DPA playbook" },
        { tool: "fetch_blob", use: "Read each precedent's relevant clauses.", example: "Open each executed DPA" },
        { tool: "ask", use: "Find approvals, escalations and reasons for exceptions.", example: "Which DPA liability exceptions did the GC approve in the last year, and why? Cite the approval emails." },
      ],
      steps: [
        "Confirm the contract type, precedent set and clauses to cover.",
        "For each clause, extract the position taken in every precedent and group similar positions.",
        "Identify the standard position, the fallbacks accepted and the positions only accepted with escalation.",
        "Attach the approval evidence and the reason for each fallback from Work IQ.",
        "Compare with the existing playbook and list where practice has drifted from it.",
        "Draft the playbook entries: position, rationale, fallback language, approval level and precedent count.",
      ],
      output: [
        "Summary: precedents reviewed, clauses covered, main drift from the current playbook.",
        "Playbook table: clause, preferred position, fallbacks, walk-away, approval level, precedents.",
        "Drift report: where signed deals differ from the playbook.",
        "Proposed playbook text for approval by the playbook owner.",
      ],
      guardrails: [
        "A playbook is policy. Present the result as a proposal for the playbook owner and the GC to approve.",
        "Do not treat a one-off concession as a standard fallback. Show how often each position was accepted.",
        "Keep the playbook internal. Label it privileged and confidential where the organisation's policy requires.",
      ],
      examples: [
        "Build a DPA playbook from the deals we signed in the last two years.",
        "What do we usually accept on limitation of liability in supplier contracts?",
        "Refresh the customer MSA playbook and show where we've drifted from it.",
      ],
      related: ["contract-playbook-review", "contract-key-terms-extraction"],
    },
    {
      name: "contract-relationship-map",
      scenario: "Map how contracts fit together",
      title: "Contract relationship map",
      summary: "Maps how a set of agreements fit together: master, schedules, orders, amendments, side letters and precedence.",
      description:
        "Maps how the contracts with a counterparty or for a project fit together: master agreements, statements of work, order forms, schedules, amendments, side letters, NDAs and DPAs. Shows which document governs, the order of precedence, cross-references and conflicts. Uses Work IQ to find every related document in SharePoint, OneDrive and email attachments. Use when asked how our contracts with a party fit together, which terms apply to an order, or to untangle a contract family before a renewal, dispute or acquisition.",
      inputs: [
        "Counterparty, project or deal.",
        "The question, if any: for example, which liability cap applies to SOW 7.",
      ],
      workiqValue:
        "Contract families are rarely filed together. Amendments sit in email attachments, side letters in someone's OneDrive and SOWs on a project site. Work IQ finds them across Microsoft 365 so the map is complete.",
      workiq: [
        { tool: "retrieve", use: "Find every agreement, amendment and order with the counterparty.", example: "All agreements, SOWs, amendments and side letters with Fabrikam" },
        { tool: "ask", use: "Find documents shared only by email or Teams.", example: "Contracts or amendments with Fabrikam sent as email attachments since 2022" },
        { tool: "fetch_blob", use: "Read precedence, entire agreement and incorporation clauses.", example: "Open 'Fabrikam MSA 2022.docx' and 'SOW 7.docx'" },
        { tool: "fetch", use: "Check file metadata to tell executed versions from drafts.", example: "/drives/{drive-id}/items/{item-id}" },
      ],
      steps: [
        "Collect every related document and record its type, date, parties and status (executed or draft).",
        "Read precedence, incorporation-by-reference and entire agreement clauses.",
        "Build the hierarchy: which document sits under which, and what each one amends or supersedes.",
        "Find conflicts between documents on key terms and apply the stated order of precedence.",
        "Answer the user's question with the governing clause and the reasoning.",
        "List gaps: referenced documents that cannot be found, or unsigned versions.",
      ],
      output: [
        "Map: a hierarchy or diagram of the contract family, in Mermaid if the host renders it.",
        "Document register: document, type, date, status, governs, amended by.",
        "Conflicts and which term prevails.",
        "Missing or unsigned documents.",
      ],
      guardrails: [
        "Where precedence is unclear or documents conflict without a rule, say so. Do not resolve it; refer it to counsel.",
        "Do not treat a draft or unsigned document as binding. Label its status.",
      ],
      examples: [
        "How do all our Fabrikam contracts fit together?",
        "Which liability cap applies to SOW 7 under the Contoso MSA?",
        "Map the agreements for the Northwind outsourcing deal before renewal.",
      ],
      related: ["contract-key-terms-extraction", "obligations-deadline-tracker"],
    },
    {
      name: "contract-redline-editing",
      scenario: "Tracked-change editing",
      title: "Tracked-change editing",
      summary: "Prepares tracked-change redlines and comments for a Word contract, for the user to review and apply.",
      description:
        "Prepares tracked-change edits for a Word contract: proposed insertions and deletions, margin comments explaining each change, and a clean summary for the counterparty. Uses Work IQ to read the current version and its history, the playbook and the agreed positions from email and meetings. Use when counsel asks to redline a contract, mark up a draft, respond to the other side's tracked changes, accept or reject their edits, or turn an issues list into tracked changes.",
      inputs: [
        "The Word document to redline (SharePoint or OneDrive link).",
        "What to change: an issues list, the playbook, or specific instructions.",
        "Whether to respond to the counterparty's existing tracked changes.",
        "Comment style: internal (with reasons) or external (for the counterparty).",
      ],
      workiqValue:
        "A good redline reflects what was agreed on calls and in email, not only the playbook. Work IQ finds those agreements and the document's version history, so each change has a reason and nothing already conceded is re-opened by mistake.",
      workiq: [
        { tool: "fetch_blob", use: "Read the current document, including the counterparty's changes.", example: "Open 'Contoso MSA v4 (Contoso comments).docx'" },
        { tool: "fetch", use: "Check version history to see what changed since our last turn.", example: "/drives/{drive-id}/items/{item-id}/versions" },
        { tool: "ask", use: "Find positions agreed in calls and email since the last draft.", example: "What did we agree with Contoso on the liability cap and audit rights in last week's call and follow-up emails?" },
        { tool: "retrieve", use: "Find the playbook fallback language to use in the redline.", example: "MSA playbook fallback wording for audit rights" },
      ],
      steps: [
        "Confirm the document, the version and what the user wants changed.",
        "If the counterparty has made changes, list each one and recommend accept, reject or counter, with the reason.",
        "Draft each edit as a tracked change: the exact text to delete, the exact text to insert, and its location.",
        "Write a comment for each edit: internal comments give the reason and source; external comments give a short, neutral rationale.",
        "Check the edits do not conflict with each other or with defined terms.",
        "Hand over the redline for the user to apply in Word. Do not change the source document.",
      ],
      output: [
        "Summary: number of changes proposed, counterparty changes accepted, rejected and countered.",
        "Redline table: clause, current text, proposed text, change type, comment, reason or source.",
        "Responses to the counterparty's tracked changes.",
        "Internal notes that must not go to the counterparty.",
      ],
      guardrails: [
        "Never edit, overwrite or save over the source document. Produce the redline for the user to apply, or a new copy only with approval.",
        "Every change must be visible as a tracked change. Never make silent edits, and never accept or reject the counterparty's changes in the file.",
        "Keep internal comments and reasons out of any version meant for the counterparty. Internal notes may be privileged.",
        "This is not legal advice. A qualified lawyer must approve the redline before it is sent.",
      ],
      examples: [
        "Redline the Contoso MSA using the issues list we agreed this morning.",
        "Respond to Northwind's tracked changes in the licence agreement.",
        "Mark up the supplier DPA to our playbook positions with comments for the counterparty.",
      ],
      related: ["contract-playbook-review", "final-draft-verification"],
    },
    {
      name: "obligations-deadline-tracker",
      scenario: "Obligations and deadlines tracker",
      title: "Obligations and deadlines tracker",
      summary: "Lists contractual obligations and deadlines, such as renewals, notice dates and deliverables, with owners and status.",
      description:
        "Builds and maintains a tracker of contractual obligations and deadlines: renewal and notice dates, reporting and audit duties, payment milestones, SLAs, insurance and certification requirements. Uses Work IQ to read the contracts and to check mail, meetings and Teams for evidence that each obligation was met. Use when asked what deadlines are coming up, which contracts auto-renew soon, what we owe a counterparty, or whether an obligation has been fulfilled.",
      inputs: [
        "Contracts in scope: a counterparty, library, contract type or the whole register.",
        "Time window. Default: the next 90 days.",
        "Which side's obligations: ours, theirs or both.",
      ],
      workiqValue:
        "Deadlines are in the contract, but proof of performance is in the inbox: the notice that was sent, the report delivered, the certificate received. Work IQ checks both, so the tracker shows what is actually done, not just what is due.",
      workiq: [
        { tool: "retrieve", use: "Find the contracts and any existing obligations register.", example: "Contract obligations register and executed supplier contracts" },
        { tool: "fetch_blob", use: "Read renewal, notice, reporting and payment clauses.", example: "Open 'Contoso SaaS agreement - signed.pdf'" },
        { tool: "ask", use: "Find evidence each obligation was met.", example: "Did we send Contoso the annual security report due in October? Cite the email." },
        { tool: "ask", use: "Identify the business owner for each contract.", example: "Who manages the Contoso relationship day to day?" },
        { tool: "create_entity", use: "Optionally add reminder events to the user's own calendar, only after approval.", example: "Create a calendar reminder: 'Contoso non-renewal notice due 15 Jan'", approval: true },
      ],
      steps: [
        "Read each contract and extract obligations: who, what, when, trigger and clause reference.",
        "Calculate dates: notice deadlines from renewal dates, recurring obligations from the effective date. Show the calculation.",
        "Use Work IQ to check for evidence of performance and mark each obligation met, due, overdue or unknown.",
        "Assign an owner to each obligation from Work IQ people context.",
        "Sort by date and highlight auto-renewals and notice windows closing soon.",
        "Offer calendar reminders and owner nudges. Create them only after approval.",
      ],
      output: [
        "Summary: obligations due, overdue and closing notice windows in the period.",
        "Tracker: contract, obligation, party, due date, calculation, owner, status, evidence.",
        "Auto-renewals and notice deadlines in the window.",
        "Draft reminders to owners (unsent).",
      ],
      guardrails: [
        "Show how every date was calculated, and flag ambiguous notice mechanics (business days, receipt versus sending) for a lawyer to confirm.",
        "Do not send a notice to a counterparty. Formal notices must follow the contract's notice clause and be approved by counsel.",
      ],
      examples: [
        "What contract deadlines do we have in the next 90 days?",
        "Which supplier contracts auto-renew before March, and when must we give notice?",
        "Have we met our reporting obligations to Contoso this year?",
      ],
      related: ["contract-key-terms-extraction", "contract-relationship-map"],
    },
    {
      name: "final-draft-verification",
      scenario: "Final draft verification",
      title: "Final draft verification",
      summary: "Checks the execution version against the agreed draft and the deal terms before signature.",
      description:
        "Checks a contract before signature: compares the execution version with the last agreed draft, confirms the commercial terms match the approvals, and checks defined terms, cross-references, party names, dates, schedules and signature blocks. Uses Work IQ to find the agreed draft, the approval emails and the version history. Use when counsel asks to verify a final draft, check the execution copy, confirm nothing changed since the last turn, or run a pre-signature check.",
      inputs: [
        "The execution version to check.",
        "The last agreed draft, or let Work IQ find it from version history and email.",
        "Approved deal terms, if the user has them; otherwise Work IQ finds the approval.",
      ],
      workiqValue:
        "Late, unflagged changes are the main risk at signing. Work IQ finds the last version both sides agreed in email, the internal approval of the commercial terms and the file's version history, so the check is against what was actually agreed.",
      workiq: [
        { tool: "fetch", use: "Read the file's version history to find the last agreed version.", example: "/drives/{drive-id}/items/{item-id}/versions" },
        { tool: "ask", use: "Find the email where both sides agreed the final draft, and the internal deal approval.", example: "Which draft of the Tailspin agreement did both sides confirm as final, and who approved the pricing?" },
        { tool: "fetch_blob", use: "Read the execution version and the agreed draft for comparison.", example: "Open 'Tailspin agreement - execution version.pdf'" },
        { tool: "retrieve", use: "Find the signing authority policy.", example: "Signature authority and delegation policy" },
      ],
      steps: [
        "Identify the agreed draft and the execution version. State which files and versions you compared.",
        "Compare them text by text and list every difference, however small.",
        "Check commercial terms against the approval: price, term, caps, discounts, payment terms.",
        "Check mechanics: party legal names and numbers, defined terms used but not defined, broken cross-references, missing schedules, dates and blanks.",
        "Check the signature blocks and that the signatory has authority under policy.",
        "Give a clear result: ready to sign, or not ready with the list of fixes.",
      ],
      output: [
        "Result: ready to sign or not ready, with the blocking issues.",
        "Differences from the agreed draft: location, agreed text, execution text, material or not.",
        "Commercial terms check against the approval.",
        "Mechanical checks: defined terms, cross-references, schedules, blanks, signature blocks.",
      ],
      guardrails: [
        "Report every difference, even if it looks harmless. Let the lawyer decide what is material.",
        "Do not edit the execution version or arrange signature. A qualified lawyer signs off the check.",
      ],
      examples: [
        "Verify the Tailspin execution version before the CEO signs it today.",
        "Did anything change in the Contoso MSA since we agreed v6?",
        "Run a pre-signature check on this NDA.",
      ],
      related: ["contract-redline-editing", "draft-from-precedent"],
    },
    {
      name: "case-chronology",
      scenario: "Case chronology",
      title: "Case chronology",
      summary: "Builds a dated, sourced chronology of a dispute or investigation from mail, meetings, chats and documents.",
      description:
        "Builds a chronology for a dispute, claim, investigation or employment matter: every relevant event with its date, the people involved, what happened and the source. Uses Work IQ to search Microsoft 365 email, meetings, Teams chats and documents the user can access. Use when litigation or employment counsel asks for a case chronology, a timeline of events, a fact summary for outside counsel, or who knew what and when.",
      inputs: [
        "Matter name and a short description of the issues.",
        "Date range, key people, counterparties and search terms.",
        "Whether the output is internal working notes or for outside counsel.",
      ],
      workiqValue:
        "The facts of a dispute are spread across years of email, meeting invites, Teams chats and document versions. Work IQ searches them together with dates and participants, so the chronology is complete and every entry is traceable to its source.",
      workiq: [
        { tool: "ask", use: "Find key events, decisions and communications for each issue in the date range.", example: "Timeline of communications with Fabrikam about late deliveries from January to June 2026, with dates and participants" },
        { tool: "retrieve", use: "Find contracts, reports and documents relevant to the matter.", example: "Fabrikam delivery reports, change requests and escalation memos 2026" },
        { tool: "fetch", use: "Read key messages and meetings in full to confirm dates, senders and attendees.", example: "/me/messages/{id} and /me/events/{id}" },
        { tool: "call_function", use: "Run targeted searches for specific terms across mail and files.", example: "/search/query for 'penalty' OR 'termination' with Fabrikam, 2026" },
      ],
      steps: [
        "Confirm the issues, date range, people and search terms.",
        "Collect events with Work IQ for each issue. Prefer original messages and documents over summaries.",
        "Record each event: date and time, event, people, source, issue tag and significance.",
        "Merge duplicates and resolve date conflicts. Note where sources disagree.",
        "Mark the key events and gaps in the record, such as missing periods or people not yet searched.",
        "Summarise the narrative in a few paragraphs, using only cited events.",
      ],
      output: [
        "Narrative summary of the key facts.",
        "Chronology table: date, event, people, issue, source, significance.",
        "Conflicting or uncertain facts.",
        "Gaps in the record and suggested further searches or custodians.",
      ],
      guardrails: [
        "Label the chronology 'Privileged and confidential, prepared at the request of counsel' unless counsel says otherwise.",
        "Do not forward or share the chronology or the source communications. Counsel decides who receives it.",
        "Record facts, not conclusions about liability or intent. This is not legal advice.",
        "Searching is read-only. Do not move, label, delete or alter any message or file.",
      ],
      examples: [
        "Build a chronology of the Fabrikam delivery dispute since January.",
        "Who knew about the pricing error and when? Give me a dated timeline.",
        "Prepare a fact chronology for outside counsel on the Contoso termination.",
      ],
      related: ["litigation-hold-custodians", "legal-intake-triage"],
    },
    {
      name: "regulatory-gap-analysis",
      scenario: "Regulatory gaps",
      title: "Regulatory gap analysis",
      summary: "Compares a regulation's requirements with current policies, contracts and practice, and lists the gaps with owners.",
      description:
        "Runs a regulatory gap analysis: breaks a new or changed regulation into requirements, then checks internal policies, procedures, contracts and evidence of practice in Microsoft 365 through Work IQ to find what is covered, partly covered or missing. Use when legal or compliance asks for a gap analysis, a readiness check for a new rule such as the EU AI Act, DORA or a privacy law, what we need to change for a regulation, or which contracts need updating.",
      inputs: [
        "The regulation, article or guidance, as a link or text the user provides.",
        "Scope: business units, products, entities and jurisdictions.",
        "Deadline for compliance, if known.",
      ],
      workiqValue:
        "Policies on SharePoint say what should happen; mail, Teams and meeting notes show what does happen. Work IQ checks both, plus contract templates and prior assessments, so each gap is tied to evidence and a likely owner.",
      workiq: [
        { tool: "retrieve", use: "Find policies, procedures, templates and prior assessments relevant to each requirement.", example: "Incident reporting policy, ICT third-party risk procedure and prior DORA readiness assessment" },
        { tool: "ask", use: "Find evidence of current practice and work already under way.", example: "What has the security team said about meeting the 4-hour incident reporting requirement? Cite emails and meeting notes." },
        { tool: "ask", use: "Identify owners for each requirement area.", example: "Who owns third-party ICT risk management?" },
        { tool: "list_agents", use: "Check for a compliance or policy Copilot agent the organisation provides.", example: "Agents related to compliance or regulatory change" },
      ],
      steps: [
        "Break the regulation into numbered requirements, each with its source article. Use only the text the user provides or a cited source.",
        "For each requirement, find the policy, procedure, contract clause or control that addresses it.",
        "Use Work IQ to check evidence that the control operates in practice.",
        "Rate each requirement: covered, partly covered, gap or not applicable, with the reason.",
        "Name the likely owner and suggest a remediation action and priority.",
        "List contracts or templates that need updating.",
      ],
      output: [
        "Summary: requirements assessed, gaps by priority, and the deadline.",
        "Gap table: requirement, article, current coverage, evidence, rating, owner, remediation.",
        "Contracts and templates needing change.",
        "Questions for counsel on interpretation.",
      ],
      guardrails: [
        "This is not legal advice. Interpretation of the regulation is for a qualified lawyer or compliance officer.",
        "Use the regulation text the user supplies or cites. Do not rely on memory for article numbers or obligations; flag anything unverified.",
        "Do not paste internal information into public web searches.",
      ],
      examples: [
        "Run a DORA gap analysis against our ICT risk policies.",
        "What do we need to change for the EU AI Act obligations on deployers?",
        "Which of our customer contracts need updating for the new data transfer rules?",
      ],
      related: ["contract-key-terms-extraction", "legal-intake-triage"],
    },
    {
      name: "nda-fast-track",
      title: "NDA fast track",
      summary: "Triages an incoming NDA against the standard positions and says whether it can be signed, needs light edits or needs a lawyer.",
      description:
        "Fast-tracks non-disclosure agreements. Checks an incoming or counterparty NDA against the organisation's standard NDA positions, checks whether an NDA with the party already exists, and gives a clear route: sign as is, sign with standard edits, or send to a lawyer. Uses Work IQ to find the NDA playbook, existing NDAs and the request email. Use when someone asks to review an NDA, whether we already have an NDA with a company, or for a quick NDA check.",
      inputs: [
        "The NDA (attachment, link or pasted text) and the counterparty.",
        "Purpose of the disclosure and whether it is mutual or one-way.",
      ],
      workiqValue:
        "Many NDA requests are duplicates or nearly standard. Work IQ checks for an existing NDA with the party and reads the standard positions, so routine NDAs move in minutes and lawyers see only the ones that need them.",
      workiq: [
        { tool: "retrieve", use: "Find the NDA playbook, standard template and any existing NDA with the counterparty.", example: "Standard mutual NDA, NDA playbook and any signed NDA with Tailspin Toys" },
        { tool: "ask", use: "Find the request context: who asked, why and the deadline.", example: "Who asked for an NDA with Tailspin and what is it for?" },
        { tool: "fetch_blob", use: "Read the incoming NDA.", example: "Open the NDA attached to the request email" },
      ],
      steps: [
        "Check whether a signed NDA with the counterparty already covers the purpose and is still in force.",
        "Check the key terms against the standard: mutuality, definition of confidential information, term and survival, permitted disclosures, residuals, non-solicit, governing law, injunctive relief.",
        "Classify the NDA: green (sign as is), amber (standard edits only) or red (send to a lawyer), with the reasons.",
        "For amber, list the standard edits using the playbook wording.",
        "Draft the reply to the requester (unsent).",
      ],
      output: [
        "Route: green, amber or red, and why.",
        "Existing NDA check: found or not, with link, term and scope.",
        "Term check table: term, their position, our standard, result.",
        "Standard edits (amber) and draft reply to the requester.",
      ],
      guardrails: [
        "Use only the organisation's documented standard positions. Anything outside them is red.",
        "Red NDAs and anything unusual (non-competes, IP assignment, exclusivity) go to a qualified lawyer.",
      ],
      examples: [
        "Can I sign this NDA from Tailspin?",
        "Do we already have an NDA with Northwind?",
        "Quick check on this one-way NDA before tomorrow's demo.",
      ],
      related: ["contract-playbook-review", "legal-intake-triage"],
    },
    {
      name: "legal-intake-triage",
      title: "Legal intake triage",
      summary: "Sorts incoming legal requests from mail and Teams into a prioritised queue with type, urgency, owner and missing information.",
      description:
        "Triages incoming legal requests that arrive by email, Teams chats and channels, and meeting asks. Classifies each request by type, urgency and risk, spots duplicates, suggests the right lawyer or self-service route, and lists what information is missing. Uses Work IQ to read the requests and the team's routing rules. Use when legal ops or counsel asks to triage the legal inbox, what requests are waiting, who should take a request, or for a daily legal intake summary.",
      inputs: [
        "Where requests arrive: the user's inbox, a shared mailbox the user can access, or a Teams channel.",
        "Time window. Default: since the last business day.",
        "Routing rules or team coverage, if not documented on SharePoint.",
      ],
      workiqValue:
        "Legal requests land in many places and often repeat. Work IQ reads mail and Teams together, links follow-ups to the original request and finds the routing rules and who covers what, so nothing is missed or handled twice.",
      workiq: [
        { tool: "ask", use: "Find new legal requests in mail and Teams in the window.", example: "New requests to the legal team by email or in the Legal Help channel since yesterday morning" },
        { tool: "retrieve", use: "Find the intake routing rules, team coverage and self-service guides.", example: "Legal team coverage matrix and contract request process" },
        { tool: "fetch", use: "Read a request in full, with attachments, before classifying it.", example: "/me/messages/{id}" },
        { tool: "call_function", use: "Check a lawyer's availability before suggesting assignment.", example: "Free/busy for the commercial counsel this week" },
      ],
      steps: [
        "Collect requests in the window and merge follow-ups and duplicates into one item.",
        "Classify each: type (contract, NDA, dispute, employment, privacy, regulatory, corporate, advice), urgency and risk.",
        "List the information missing for each request, such as counterparty, value, deadline or documents.",
        "Suggest an owner from the routing rules and availability, or a self-service route.",
        "Flag anything time-critical: court or regulator deadlines, litigation threats, data incidents.",
        "Draft acknowledgements and requests for missing information (unsent).",
      ],
      output: [
        "Summary: new requests, urgent items and items needing information.",
        "Queue: request, requester, type, urgency, risk, suggested owner, missing information, source.",
        "Time-critical items.",
        "Draft acknowledgements (unsent).",
      ],
      guardrails: [
        "Escalate anything mentioning a lawsuit, regulator, data breach or whistleblowing to the user at the top of the output.",
        "Do not forward requests or attachments. Many contain privileged or personal information; the user routes them.",
        "Do not answer the legal question in the acknowledgement.",
      ],
      examples: [
        "Triage the legal inbox since yesterday.",
        "What legal requests came in through Teams this week, and who should take them?",
        "Give me today's legal intake summary.",
      ],
      related: ["nda-fast-track", "case-chronology"],
    },
    {
      name: "litigation-hold-custodians",
      title: "Litigation hold custodian mapping",
      summary: "Identifies likely custodians and data locations for a legal hold and drafts the hold notice for counsel.",
      description:
        "Prepares a litigation or legal hold: identifies likely custodians and where their relevant data lives, such as mailboxes, Teams chats and channels, SharePoint sites, OneDrive and connected sources, and drafts the hold notice for counsel to approve. Uses Work IQ to see who was involved in the matter and where the work happened. Use when counsel asks who should be on a legal hold, where relevant data is stored, to scope a preservation request or to draft a hold notice.",
      inputs: [
        "Matter name, issues and date range.",
        "Known key people, teams and counterparties.",
        "The hold notice template, if the user has one; otherwise Work IQ finds it.",
      ],
      workiqValue:
        "Custodian lists built from memory miss people. Work IQ shows who actually sent, received, met and chatted about the matter, and which sites and channels held the work, so the hold scope is evidence-based.",
      workiq: [
        { tool: "ask", use: "Find people involved in the matter and how.", example: "Who emailed, met or chatted about the Fabrikam delivery issues between January and June 2026?" },
        { tool: "retrieve", use: "Find SharePoint sites, Teams channels and documents where the matter was worked on.", example: "Sites, channels and folders containing Fabrikam project documents" },
        { tool: "discover", use: "Check connected sources that may also hold relevant data.", example: "Copilot connectors for ticketing or CRM systems" },
        { tool: "retrieve", use: "Find the legal hold notice template and hold procedure.", example: "Legal hold notice template and preservation procedure" },
      ],
      steps: [
        "Confirm the matter, issues, date range and known people.",
        "Use Work IQ to find everyone involved and rank them by involvement: key, secondary or peripheral. Give the evidence for each.",
        "Map data locations for each custodian and for shared sites, channels and connected sources.",
        "Flag departed employees, external parties and shared mailboxes that need special handling.",
        "Draft the hold notice and custodian questionnaire from the template, for counsel to approve.",
        "List the preservation steps the records or IT team must take in their own tools.",
      ],
      output: [
        "Summary: custodians by tier and data locations found.",
        "Custodian table: person, role, involvement, evidence, data locations, notes.",
        "Shared locations: sites, channels, mailboxes and connected sources.",
        "Draft hold notice and questionnaire (unsent), and preservation steps for IT.",
      ],
      guardrails: [
        "Read only. Never delete, move, label, archive or alter any message, file or chat. Preservation is applied by records or IT in their own tools.",
        "Do not send the hold notice or contact custodians. Counsel approves and issues it.",
        "Label the custodian analysis 'Privileged and confidential, prepared at the request of counsel' and do not share it beyond the legal team.",
        "Work IQ only sees what the user can access. Say that the custodian list may be incomplete and needs an eDiscovery search to confirm.",
      ],
      examples: [
        "Who should be on the legal hold for the Fabrikam dispute?",
        "Where is the data for the Contoso termination matter stored?",
        "Draft a hold notice for the pricing investigation custodians.",
      ],
      related: ["case-chronology", "legal-intake-triage"],
    },
  ],
};
