import { getUserAllowedScopeIds } from "./users.js";

export function listUserMessages({ state, settings, user, limit = 50 }) {
  if (!user) return [];
  const allowed = new Set(getUserAllowedScopeIds({ user, state, settings }));
  return Object.values(state.messages || {})
    .filter((message) => message.userId === user.id)
    .filter((message) => allowed.has(message.scopeId))
    .sort((a, b) => Date.parse(b.createdAt || "") - Date.parse(a.createdAt || ""))
    .slice(0, limit);
}
