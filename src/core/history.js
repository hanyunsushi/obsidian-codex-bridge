import { getUserAllowedScopeIds } from "./users.js";

export function listUserMessages({ state, settings, user, limit = 50 }) {
  return listVisibleUserMessages({ state, settings, user })
    .sort((a, b) => Date.parse(b.createdAt || "") - Date.parse(a.createdAt || ""))
    .slice(0, limit);
}

export function listUserThreads({ state, settings, user, limit = 50 }) {
  const groups = new Map();
  const pins = state.historyPins?.[user?.id] || {};
  for (const message of listVisibleUserMessages({ state, settings, user })) {
    const id = normalizeThreadId(message.threadId) || `legacy_${message.id}`;
    const group = groups.get(id) || { id, messages: [], pinnedAt: pins[id] || null };
    group.messages.push(message);
    groups.set(id, group);
  }

  return [...groups.values()]
    .map((group) => summarizeThread(group))
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return Date.parse(b.updatedAt || "") - Date.parse(a.updatedAt || "");
    })
    .slice(0, limit);
}

export function normalizeThreadId(value) {
  const id = String(value || "").trim();
  if (!id) return "";
  if (!/^[A-Za-z0-9_-]{1,96}$/.test(id)) return "";
  return id;
}

function listVisibleUserMessages({ state, settings, user }) {
  if (!user) return [];
  const allowed = new Set(getUserAllowedScopeIds({ user, state, settings }));
  return Object.values(state.messages || {})
    .filter((message) => message.userId === user.id)
    .filter((message) => allowed.has(message.scopeId));
}

function summarizeThread(group) {
  const messages = group.messages
    .slice()
    .sort((a, b) => Date.parse(a.createdAt || "") - Date.parse(b.createdAt || ""));
  const first = messages[0] || {};
  const last = messages[messages.length - 1] || first;
  return {
    id: group.id,
    title: first.question || "未命名问答",
    scopeId: last.scopeId || first.scopeId || "",
    createdAt: first.createdAt || "",
    updatedAt: last.updatedAt || last.createdAt || first.createdAt || "",
    messageCount: messages.length,
    messages,
    mode: first.mode || last.mode || "chat",
    pinned: Boolean(group.pinnedAt),
    pinnedAt: group.pinnedAt || null,
  };
}
