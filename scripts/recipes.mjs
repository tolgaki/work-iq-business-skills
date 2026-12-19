// Only these fixed, single-record reads can enter a recipe. Catalog text is never code.
const sources = {
  file: {
    label: "file metadata",
    binding: "drive and file IDs; metadata only",
    ids: ["DriveId", "ItemId"],
    path: (drive, item) => `/drives/${drive}/items/${item}?$select=id,name,webUrl,lastModifiedDateTime,eTag`,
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
  if (!Array.isArray(evidence) || evidence.length !== 2) throw Error("expected two evidence sources");
  const names = new Set();
  return evidence.map((source) => {
    const match = /^([a-z][a-zA-Z0-9]{1,36}):(file|mail|event|chat|approvalMail|invite)$/.exec(source);
    if (!match || names.has(match[1])) throw Error(`invalid or duplicate evidence source: ${source}`);
    const [, name, type] = match;
    names.add(name);
    const { ids, path, binding, label } = sources[type];
    const params = ids.map((suffix) => name + suffix);
    const role = name.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);
    return { name: `${name}Evidence`, type, label: `${role} (${label})`, binding, params, url: path(...params.map((id) => "${@" + id + "}")) };
  });
}

export function renderRecipe(skill) {
  const reads = evidenceReads(skill.evidence);
  return [
    "wiqr/1.1",
    `params { ${reads.flatMap((r) => r.params).map((p) => `${p}: string`).join(", ")} }`,
    ...reads.map((r) => `${r.name} = fetch "${r.url}"`),
    `output { ${reads.map((r) => `${r.name}: $${r.name}`).join(", ")} }`,
    "",
  ].join("\n");
}
