import test from "node:test";
import assert from "node:assert/strict";
import { createDefaultState, mergePluginData, mergeSettings } from "../src/core/config.js";
import { listUserMessages, listUserThreads } from "../src/core/history.js";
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

test("user message history only returns the current user's accessible messages", () => {
  const settings = mergeSettings();
  const state = createDefaultState();
  const user = { id: "sub2_2", provider: "sub2", loginName: "user@local", role: "user" };
  state.users[user.id] = user;
  state.users.sub2_3 = { id: "sub2_3", provider: "sub2", loginName: "other@local", role: "user" };
  state.messages.m1 = { id: "m1", userId: user.id, scopeId: "xinsha", question: "新沙问题", createdAt: "2026-06-08T09:00:00.000Z" };
  state.messages.m2 = { id: "m2", userId: "sub2_3", scopeId: "xinsha", question: "别人的问题", createdAt: "2026-06-08T10:00:00.000Z" };
  state.messages.m3 = { id: "m3", userId: user.id, scopeId: "personal", question: "个人问题", createdAt: "2026-06-08T11:00:00.000Z" };
  setUserAllowedScopeIds({ state, userId: user.id, scopeIds: ["xinsha"], settings });

  const messages = listUserMessages({ state, settings, user });

  assert.deepEqual(messages.map((message) => message.id), ["m1"]);
});

test("user history groups messages from the same browser thread into one conversation", () => {
  const settings = mergeSettings();
  const state = createDefaultState();
  const user = { id: "sub2_2", provider: "sub2", loginName: "user@local", role: "user" };
  state.users[user.id] = user;
  state.users.sub2_3 = { id: "sub2_3", provider: "sub2", loginName: "other@local", role: "user" };
  state.messages.m1 = {
    id: "m1",
    threadId: "thread_same",
    userId: user.id,
    scopeId: "xinsha",
    question: "第一问",
    answer: "第一答",
    createdAt: "2026-06-08T09:00:00.000Z",
  };
  state.messages.m2 = {
    id: "m2",
    threadId: "thread_same",
    userId: user.id,
    scopeId: "xinsha",
    question: "第二问",
    answer: "第二答",
    createdAt: "2026-06-08T09:05:00.000Z",
  };
  state.messages.m3 = {
    id: "m3",
    threadId: "thread_other",
    userId: user.id,
    scopeId: "xinsha",
    question: "另一个会话",
    answer: "另一个回答",
    createdAt: "2026-06-08T09:02:00.000Z",
  };
  state.messages.m4 = {
    id: "m4",
    threadId: "thread_same",
    userId: "sub2_3",
    scopeId: "xinsha",
    question: "别人的同名会话",
    createdAt: "2026-06-08T09:06:00.000Z",
  };
  state.messages.m5 = {
    id: "m5",
    threadId: "thread_blocked",
    userId: user.id,
    scopeId: "personal",
    question: "无权限会话",
    createdAt: "2026-06-08T09:07:00.000Z",
  };
  setUserAllowedScopeIds({ state, userId: user.id, scopeIds: ["xinsha"], settings });

  const threads = listUserThreads({ state, settings, user });

  assert.deepEqual(threads.map((thread) => thread.id), ["thread_same", "thread_other"]);
  assert.equal(threads[0].title, "第一问");
  assert.equal(threads[0].messageCount, 2);
  assert.equal(threads[0].updatedAt, "2026-06-08T09:05:00.000Z");
  assert.deepEqual(threads[0].messages.map((message) => message.id), ["m1", "m2"]);
});
