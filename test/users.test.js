import test from "node:test";
import assert from "node:assert/strict";
import {
  createUser,
  createUserSession,
  findUserBySession,
  loginUser,
  publicUser,
} from "../src/core/users.js";

test("createUser registers a local account with an initial trust score", () => {
  const state = { users: {}, sessions: {} };
  const user = createUser(state, { name: "Hinaw", password: "local-pass" });

  assert.match(user.id, /^user_/);
  assert.equal(user.loginName, "hinaw");
  assert.equal(user.displayName, "Hinaw");
  assert.equal(user.trust, 1);
  assert.equal(user.ratings, 0);
  assert.match(user.passwordHash, /^pbkdf2_sha256\$/);
  assert.notEqual(user.passwordHash, createUser({ users: {}, sessions: {} }, { name: "Other", password: "local-pass" }).passwordHash);
  assert.equal(publicUser(user).passwordHash, undefined);
});

test("createUser rejects duplicate login names", () => {
  const state = { users: {}, sessions: {} };
  createUser(state, { name: "Hinaw", password: "local-pass" });

  assert.throws(
    () => createUser(state, { name: " hinaw ", password: "another-pass" }),
    /already exists/,
  );
});

test("loginUser verifies the password before creating a session", () => {
  const state = { users: {}, sessions: {} };
  const user = createUser(state, { name: "Hinaw", password: "local-pass" });

  assert.throws(() => loginUser(state, { name: "Hinaw", password: "bad-pass" }), /Invalid credentials/);

  const login = loginUser(state, { name: "hinaw", password: "local-pass" });
  assert.equal(login.user.id, user.id);
});

test("createUserSession links a token to a public user", () => {
  const state = { users: {}, sessions: {} };
  const user = createUser(state, { name: "Hinaw", password: "local-pass" });
  const sessionToken = createUserSession(state, user.id);

  assert.match(sessionToken, /^sess_/);
  assert.equal(findUserBySession(state, sessionToken).id, user.id);
  assert.equal(findUserBySession(state, "missing"), null);
});
