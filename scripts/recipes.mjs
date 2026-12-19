// Only fixed read operations can enter a recipe. Catalog text is never code.
const sources = {
  calendar: {
    label: "calendar window",
    binding: "calendar occurrences; check cancellations and actual attendance separately",
    ids: ["StartUtc", "EndUtc"],
    path: (start, end) => `/me/calendarView?startDateTime=${start}&endDateTime=${end}&$select=id,subject,start,end,isCancelled,organizer,webLink&$top=50`,
  },
  inbox: {
    label: "Inbox window",
    binding: "Inbox candidates only; read selected threads before deciding",
    ids: ["StartUtc", "EndUtc"],
    path: (start, end) => `/me/mailFolders/inbox/messages?$filter=receivedDateTime ge ${start} and receivedDateTime lt ${end}&$orderby=receivedDateTime desc&$select=id,subject,from,receivedDateTime,conversationId,importance,webLink&$top=50`,
  },
  mail: {
    label: "email",
    binding: "message id, not conversationId; one email",
    ids: ["MessageId"],
    path: (id) => `/me/messages/${id}?$select=id,subject,from,receivedDateTime,conversationId,webLink,body`,
  },
  approvalMail: {
    label: "email with send time",
    binding: "message id; send and receipt times, not proof of approval",
    ids: ["MessageId"],
    path: (id) => `/me/messages/${id}?$select=id,subject,from,sentDateTime,receivedDateTime,conversationId,webLink,body`,
  },
  event: {
    label: "event",
    binding: "calendar event occurrence id; not attendance or minutes",
    ids: ["EventId"],
    path: (id) => `/me/events/${id}?$select=id,subject,start,end,organizer,isCancelled,webLink`,
  },
  invite: {
    label: "invite with responses",
    binding: "calendar occurrence id; invitees and responses, not actual attendance",
    ids: ["EventId"],
    path: (id) => `/me/events/${id}?$select=id,subject,start,end,organizer,isCancelled,attendees,webLink`,
  },
  chat: {
    label: "chat message",
    binding: "chat id and message id from that chat; one post",
    ids: ["ChatId", "MessageId"],
    path: (chat, id) => `/chats/${chat}/messages/${id}?$select=id,createdDateTime,lastModifiedDateTime,from,body`,
  },
};

export function evidenceReads(evidence) {
  if (!Array.isArray(evidence) || evidence.length < 2 || evidence.length > 6) throw Error("expected two to six evidence sources");
  const names = new Set();
  const files = [];
  const reads = [];
  for (const source of evidence) {
    const match = typeof source === "string" && /^([a-z][a-zA-Z0-9]{1,36}):([a-zA-Z]+)$/.exec(source);
    if (!match || names.has(match[1]) || match[1] === "documents" || (match[2] !== "file" && !Object.hasOwn(sources, match[2]))) {
      throw Error(`invalid or duplicate evidence source: ${source}`);
    }
    const [, name, type] = match;
    names.add(name);
    const role = name.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);
    if (type === "file") {
      files.push({ role, param: `${name}Url` });
      continue;
    }
    const { ids, path, binding, label } = sources[type];
    const params = ids.map((suffix) => name + suffix);
    reads.push({ name: `${name}Evidence`, type, label: `${role} (${label})`, binding, params, url: path(...params.map((id) => "${@" + id + "}")) });
  }
  if (files.length) {
    const entries = files.map(({ param }) => `{ fileUrl: @${param}, returnContent: true }`);
    const fields = files.length === 1 ? `fileUrl: @${files[0].param}, returnContent: true` : `files: [${entries.join(", ")}]`;
    reads.unshift({
      name: "documentsEvidence", type: "file", label: `${files.map((f) => f.role).join(" + ")} (text)`,
      binding: "siteKey and verified URLs; match each result to its source URL",
      params: ["siteKey", ...files.map((f) => f.param)],
      url: "/sharepoint/get_structured_text", body: `{ siteKey: @siteKey, ${fields} }`,
    });
  }
  const params = reads.flatMap((r) => r.params);
  if (new Set(params).size !== params.length) throw Error("duplicate evidence source parameter");
  return reads;
}

// Static planning accepts inline comma-separated declarations that fail at execution.
export function renderRecipe(skill, { probe = false } = {}) {
  const reads = evidenceReads(skill.evidence);
  const params = reads.flatMap((r) => r.params);
  return [
    "wiqr/1.1",
    "params {",
    ...params.map((p) => `  ${p}: string`),
    "}",
    ...(probe ? [] : reads.map((r) => `${r.name} = ${r.body ? "call_function" : "fetch"} "${r.url}"${r.body ? " " + r.body : ""}`)),
    `output { ${reads.map((r) => `${r.name}: ${probe ? r.body ?? JSON.stringify(r.url) : "$" + r.name}`).join(", ")} }`,
    "",
  ].join("\n");
}

export function fixtureValues(reads) {
  return Object.fromEntries(reads.flatMap((r) => r.params).map((key) => {
    if (key.endsWith("Url")) return [key, `https://example.invalid/${key}.xlsx`];
    if (key.endsWith("StartUtc")) return [key, "2026-12-01T00:00:00Z"];
    if (key.endsWith("EndUtc")) return [key, "2026-12-02T00:00:00Z"];
    return [key, `demo-${key}`];
  }));
}

// Build the equivalent direct calls without parsing or evaluating recipe text.
export function directCalls(skill, values, sessionId) {
  const reads = evidenceReads(skill.evidence);
  const urls = [];
  const calls = [];
  for (const r of reads) {
    for (const key of r.params) {
      const value = values[key];
      if (typeof value !== "string" || !value.trim()) throw Error(`Missing ${key}`);
      if (key.endsWith("Utc")) {
        if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(value) || !Number.isFinite(Date.parse(value)) ||
            new Date(value).toISOString().replace(".000Z", "Z") !== value) throw Error(`Invalid UTC boundary: ${key}`);
      } else if (key.endsWith("Url")) {
        const url = new URL(value);
        if (url.protocol !== "https:" || url.username || url.password || url.hash) throw Error(`Invalid file URL: ${key}`);
      } else if (key !== "siteKey") {
        const decoded = decodeURIComponent(value);
        if (/[/\\?#\s\x00-\x1f]|%[a-f0-9]{2}/i.test(decoded) || decoded === "." || decoded === "..") throw Error(`Invalid ID: ${key}`);
      }
    }
    if (r.body) {
      const files = r.params.slice(1).map((key) => ({ fileUrl: values[key], returnContent: true }));
      if (new Set(files.map((f) => new URL(f.fileUrl).origin)).size !== 1) throw Error("Use direct reads for separate hosts");
      if (new Set(files.map((f) => f.fileUrl)).size !== files.length) throw Error("Verify distinct file versions before comparison");
      const jsonBody = { siteKey: values.siteKey, ...(files.length === 1 ? files[0] : { files }) };
      calls.push({ name: "call_function", arguments: { sessionId, functionUrl: r.url, jsonBody } });
    } else {
      if (r.params[0].endsWith("StartUtc") && values[r.params[0]] >= values[r.params[1]]) throw Error("Empty or reversed window");
      urls.push(r.url.replace(/\$\{@(\w+)\}/g, (_, key) => values[key]));
    }
  }
  if (urls.length) calls.push({ name: "fetch", arguments: { sessionId, entityUrls: urls, query: skill.summary } });
  return calls;
}
