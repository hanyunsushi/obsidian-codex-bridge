import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { mergeSettings } from "../src/core/config.js";
import { listUserMessages } from "../src/core/history.js";
import { BridgeSqliteStore, createPluginDataWithSqlite, stateHasRows } from "../src/core/sqlite-store.js";

test("SQLite store persists bridge state objects and reloads them", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-sqlite-"));
  const dbPath = path.join(dir, "bridge.sqlite");
  const store = new BridgeSqliteStore(dbPath);
  assert.equal(store.db.prepare("PRAGMA journal_mode").get().journal_mode, "delete");
  const state = {
    users: {
      sub2_1: { id: "sub2_1", loginName: "user@example.com", role: "user", trust: 1, ratings: 0 },
    },
    sessions: {
      sess_1: { userId: "sub2_1", expiresAt: "2999-01-01T00:00:00.000Z" },
    },
    messages: {
      msg_1: {
        id: "msg_1",
        userId: "sub2_1",
        scopeId: "xinsha",
        question: "问题",
        answer: "回答",
        sources: [],
        ratings: [],
        createdAt: "2026-06-09T01:00:00.000Z",
      },
    },
    qaRecords: {
      msg_1: { id: "msg_1", scopeId: "xinsha", qaFile: "00-qa/a.md" },
    },
    triageRecords: {
      triage_1: {
        id: "triage_1",
        userId: "sub2_1",
        scopeId: "xinsha",
        status: "pending_write",
        content: "碎片信息",
        createdAt: "2026-06-09T01:00:00.000Z",
      },
    },
    userPermissions: {
      sub2_1: { scopeIds: ["xinsha"], updatedAt: "2026-06-09T01:00:00.000Z" },
    },
    historyPins: {
      sub2_1: { thread_1: "2026-06-16T12:00:00.000Z" },
    },
  };

  store.replaceState(state);
  store.close();

  const reopened = new BridgeSqliteStore(dbPath);
  const loaded = reopened.loadState();
  reopened.close();

  assert.deepEqual(loaded.users.sub2_1.loginName, "user@example.com");
  assert.deepEqual(loaded.sessions.sess_1.userId, "sub2_1");
  assert.deepEqual(loaded.messages.msg_1.question, "问题");
  assert.deepEqual(loaded.qaRecords.msg_1.qaFile, "00-qa/a.md");
  assert.deepEqual(loaded.triageRecords.triage_1.status, "pending_write");
  assert.deepEqual(loaded.userPermissions.sub2_1.scopeIds, ["xinsha"]);
  assert.deepEqual(loaded.historyPins.sub2_1.thread_1, "2026-06-16T12:00:00.000Z");
});

test("SQLite-backed state works with per-user history filtering", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-sqlite-"));
  const store = new BridgeSqliteStore(path.join(dir, "bridge.sqlite"));
  store.replaceState({
    users: {
      sub2_1: { id: "sub2_1", role: "user" },
      sub2_2: { id: "sub2_2", role: "user" },
    },
    sessions: {},
    messages: {
      msg_1: { id: "msg_1", userId: "sub2_1", scopeId: "xinsha", question: "自己的", createdAt: "2026-06-09T01:00:00.000Z" },
      msg_2: { id: "msg_2", userId: "sub2_2", scopeId: "xinsha", question: "别人的", createdAt: "2026-06-09T02:00:00.000Z" },
      msg_3: { id: "msg_3", userId: "sub2_1", scopeId: "personal", question: "无权限", createdAt: "2026-06-09T03:00:00.000Z" },
    },
    qaRecords: {},
    triageRecords: {},
    userPermissions: {
      sub2_1: { scopeIds: ["xinsha"] },
    },
  });
  const state = store.loadState();
  store.close();

  const history = listUserMessages({ state, settings: mergeSettings(), user: state.users.sub2_1 });

  assert.deepEqual(history.map((item) => item.id), ["msg_1"]);
});

test("plugin data keeps settings in JSON while state comes from SQLite", () => {
  const pluginData = { settings: { server: { port: 43111 } }, state: { users: { old: { id: "old" } } } };
  const sqliteState = { users: { fresh: { id: "fresh" } }, sessions: {}, messages: {}, qaRecords: {}, triageRecords: {}, userPermissions: {} };

  const merged = createPluginDataWithSqlite({ pluginData, sqliteState });

  assert.equal(merged.settings.server.port, 43111);
  assert.equal(merged.state.users.fresh.id, "fresh");
  assert.equal(merged.state.users.old, undefined);
  assert.equal(stateHasRows(sqliteState), true);
});
