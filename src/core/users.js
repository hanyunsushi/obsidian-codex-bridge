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
  if (!state.sessions) state.sessions = {};
  if (!state.users?.[userId]) throw new Error("User not found.");
  const token = `sess_${crypto.randomBytes(24).toString("base64url")}`;
  state.sessions[token] = {
    userId,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
  };
  return token;
}

export function findUserBySession(state, token) {
  const session = state.sessions?.[String(token || "")];
  if (!session) return null;
  if (Date.parse(session.expiresAt) <= Date.now()) {
    delete state.sessions[String(token || "")];
    return null;
  }
  return state.users?.[session.userId] || null;
}

export function findUserByLoginName(state, loginName) {
  return Object.values(state.users || {}).find((user) => user.loginName === loginName) || null;
}

export function publicUser(user) {
  if (!user) return null;
  const { passwordHash: _passwordHash, ...safeUser } = user;
  return safeUser;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("base64url");
  const hash = crypto.pbkdf2Sync(String(password || ""), salt, 120000, 32, "sha256").toString("base64url");
  return `pbkdf2_sha256$${salt}$${hash}`;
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
