import crypto from "node:crypto";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

export function normalizeLoginName(name) {
  return String(name || "").trim().toLowerCase();
}

export function createUser(state, { name, password }) {
  const loginName = normalizeLoginName(name);
  const displayName = String(name || "").trim();
  if (!loginName) throw new Error("User name is required.");
  if (loginName.length < 2) throw new Error("User name is too short.");
  if (String(password || "").length < 4) throw new Error("Password must be at least 4 characters.");
  if (findUserByLoginName(state, loginName)) throw new Error("User already exists.");

  const now = new Date().toISOString();
  const user = {
    id: `user_${crypto.randomUUID()}`,
    loginName,
    displayName,
    passwordHash: hashPassword(password),
    trust: 1,
    ratings: 0,
    outliers: 0,
    createdAt: now,
    updatedAt: now,
  };
  state.users[user.id] = user;
  return user;
}

export function loginUser(state, { name, password }) {
  const user = findUserByLoginName(state, normalizeLoginName(name));
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new Error("Invalid credentials.");
  }
  if (!String(user.passwordHash || "").startsWith("pbkdf2_sha256$")) {
    user.passwordHash = hashPassword(password);
    user.updatedAt = new Date().toISOString();
  }
  const sessionToken = createUserSession(state, user.id);
  return { sessionToken, user: publicUser(user) };
}

export function createUserSession(state, userId) {
  return createSession(state, userId);
}

export function createSub2UserSession(state, authResponse) {
  const user = upsertSub2User(state, authResponse?.user || {});
  const token = createSession(state, user.id, {
    provider: "sub2",
    sub2: {
      accessToken: authResponse?.access_token || "",
      refreshToken: authResponse?.refresh_token || "",
      tokenType: authResponse?.token_type || "Bearer",
      accessTokenExpiresAt: authResponse?.expires_in
        ? new Date(Date.now() + Number(authResponse.expires_in) * 1000).toISOString()
        : null,
    },
  });
  return { sessionToken: token, user: publicUser(user) };
}

export function upsertSub2User(state, sub2User) {
  if (!state.users) state.users = {};
  const sub2Id = sub2User?.id;
  const email = normalizeLoginName(sub2User?.email);
  const username = normalizeLoginName(sub2User?.username);
  const id = sub2Id !== undefined && sub2Id !== null
    ? `sub2_${sub2Id}`
    : `sub2_email_${hashStable(email || username)}`;
  const existing = state.users[id] || {};
  const now = new Date().toISOString();
  const displayName = String(sub2User?.username || sub2User?.email || existing.displayName || "Sub2 User").trim();
  const user = {
    ...existing,
    id,
    provider: "sub2",
    loginName: email || username || existing.loginName || id,
    displayName,
    email: sub2User?.email || existing.email || "",
    role: sub2User?.role || existing.role || "user",
    status: sub2User?.status || existing.status || "active",
    sub2UserId: sub2Id ?? existing.sub2UserId ?? null,
    trust: Number.isFinite(existing.trust) ? existing.trust : 1,
    ratings: Number.isFinite(existing.ratings) ? existing.ratings : 0,
    outliers: Number.isFinite(existing.outliers) ? existing.outliers : 0,
    createdAt: existing.createdAt || now,
    updatedAt: now,
  };
  delete user.passwordHash;
  state.users[id] = user;
  return user;
}

export function getSession(state, token) {
  const key = String(token || "");
  const session = state.sessions?.[key];
  if (!session) return null;
  if (Date.parse(session.expiresAt) <= Date.now()) {
    delete state.sessions[key];
    return null;
  }
  return session;
}

export function deleteSession(state, token) {
  const key = String(token || "");
  if (key && state.sessions?.[key]) {
    delete state.sessions[key];
    return true;
  }
  return false;
}

function createSession(state, userId, extra = {}) {
  if (!state.sessions) state.sessions = {};
  if (!state.users?.[userId]) throw new Error("User not found.");
  const token = `sess_${crypto.randomBytes(24).toString("base64url")}`;
  state.sessions[token] = {
    userId,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
    ...extra,
  };
  return token;
}

export function findUserBySession(state, token) {
  const session = getSession(state, token);
  if (!session) return null;
  return state.users?.[session.userId] || null;
}

export function findUserByLoginName(state, loginName) {
  return Object.values(state.users || {}).find((user) => user.loginName === loginName) || null;
}

export function publicUser(user) {
  if (!user) return null;
  const { passwordHash: _passwordHash, ...safeUser } = user;
  return {
    ...safeUser,
    isAdmin: isAdminUser(user),
  };
}

export function isAdminUser(user) {
  if (!user) return false;
  const role = normalizeLoginName(user.role);
  return role === "admin" || role === "administrator" || role === "owner" || user.isAdmin === true;
}

export function getUserAllowedScopeIds({ user, state, settings }) {
  const allScopeIds = (settings?.scopes || []).map((scope) => scope.id);
  if (!user) return [];
  if (isAdminUser(user)) return allScopeIds;

  const permission = state?.userPermissions?.[user.id];
  if (!permission || !Array.isArray(permission.scopeIds)) return allScopeIds;
  const allowed = new Set(permission.scopeIds);
  return allScopeIds.filter((scopeId) => allowed.has(scopeId));
}

export function setUserAllowedScopeIds({ state, userId, scopeIds, settings }) {
  const id = String(userId || "").trim();
  if (!id) throw Object.assign(new Error("User id is required."), { status: 400 });
  if (!state.users?.[id]) throw Object.assign(new Error("User not found."), { status: 404 });
  if (!state.userPermissions) state.userPermissions = {};

  const valid = new Set((settings?.scopes || []).map((scope) => scope.id));
  const nextScopeIds = [...new Set((Array.isArray(scopeIds) ? scopeIds : []).map((scopeId) => String(scopeId || "").trim()).filter(Boolean))]
    .filter((scopeId) => valid.has(scopeId));
  state.userPermissions[id] = {
    scopeIds: nextScopeIds,
    updatedAt: new Date().toISOString(),
  };
  return state.userPermissions[id];
}

export function assertUserCanAccessScope({ user, state, settings, scopeId }) {
  const allowedScopeIds = getUserAllowedScopeIds({ user, state, settings });
  if (allowedScopeIds.includes(scopeId)) return true;
  throw Object.assign(new Error("User is not allowed to access this knowledge scope."), { status: 403 });
}

export function listUsersForAdmin({ state, settings }) {
  return Object.values(state.users || {})
    .map((user) => ({
      ...publicUser(user),
      allowedScopeIds: getUserAllowedScopeIds({ user, state, settings }),
      hasExplicitPermissions: Array.isArray(state.userPermissions?.[user.id]?.scopeIds),
    }))
    .sort((a, b) => {
      if (a.isAdmin !== b.isAdmin) return a.isAdmin ? -1 : 1;
      return String(a.loginName || a.displayName || a.id).localeCompare(String(b.loginName || b.displayName || b.id));
    });
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("base64url");
  const hash = crypto.pbkdf2Sync(String(password || ""), salt, 120000, 32, "sha256").toString("base64url");
  return `pbkdf2_sha256$${salt}$${hash}`;
}

function hashStable(value) {
  return crypto.createHash("sha256").update(String(value || "unknown"), "utf8").digest("hex").slice(0, 16);
}

function verifyPassword(password, storedHash) {
  const text = String(storedHash || "");
  if (!text.startsWith("pbkdf2_sha256$")) {
    return crypto.createHash("sha256").update(String(password || ""), "utf8").digest("hex") === text;
  }
  const [, salt, expected] = text.split("$");
  if (!salt || !expected) return false;
  const actual = crypto.pbkdf2Sync(String(password || ""), salt, 120000, 32, "sha256").toString("base64url");
  return crypto.timingSafeEqual(Buffer.from(actual), Buffer.from(expected));
}
