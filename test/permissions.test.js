import test from "node:test";
import assert from "node:assert/strict";
import { createDefaultState, mergePluginData, mergeSettings } from "../src/core/config.js";
import {
  assertUserCanAccessScope,
  getUserAllowedScopeIds,
  isAdminUser,
  listUsersForAdmin,
  setUserAllowedScopeIds,
} from "../src/core/users.js";

test("plugin state includes persisted user scope permissions", () => {
  const state = createDefaultState();

  assert.deepEqual(state.userPermissions, {});

  const merged = mergePluginData({ state: { userPermissions: { user_1: { scopeIds: ["xinsha"] } } } });
  assert.deepEqual(merged.state.userPermissions.user_1.scopeIds, ["xinsha"]);
});

test("Sub2 admin users are detected by role and get every scope", () => {
  const settings = mergeSettings();
  const admin = { id: "sub2_1", provider: "sub2", role: "admin" };

  assert.equal(isAdminUser(admin), true);
  assert.deepEqual(getUserAllowedScopeIds({ user: admin, state: createDefaultState(), settings }), ["xinsha", "personal"]);
});

test("ordinary users are restricted only after an admin saves explicit scope permissions", () => {
  const settings = mergeSettings();
  const state = createDefaultState();
  const user = { id: "sub2_2", provider: "sub2", role: "user" };
  state.users[user.id] = user;

  assert.deepEqual(getUserAllowedScopeIds({ user, state, settings }), ["xinsha", "personal"]);
  setUserAllowedScopeIds({ state, userId: user.id, scopeIds: ["xinsha"], settings });

  assert.deepEqual(getUserAllowedScopeIds({ user, state, settings }), ["xinsha"]);
  assert.doesNotThrow(() => assertUserCanAccessScope({ user, state, settings, scopeId: "xinsha" }));
  assert.throws(
    () => assertUserCanAccessScope({ user, state, settings, scopeId: "personal" }),
    /not allowed to access this knowledge scope/,
  );
});

test("admin user list exposes public users with allowed scope ids", () => {
  const settings = mergeSettings();
  const state = createDefaultState();
  state.users.sub2_1 = { id: "sub2_1", provider: "sub2", loginName: "admin@local", role: "admin", trust: 1, ratings: 0 };
  state.users.sub2_2 = { id: "sub2_2", provider: "sub2", loginName: "user@local", role: "user", trust: 1, ratings: 0 };
  setUserAllowedScopeIds({ state, userId: "sub2_2", scopeIds: ["xinsha"], settings });

  const users = listUsersForAdmin({ state, settings });

  assert.deepEqual(users.map((user) => [user.id, user.isAdmin, user.allowedScopeIds]), [
    ["sub2_1", true, ["xinsha", "personal"]],
    ["sub2_2", false, ["xinsha"]],
  ]);
});
