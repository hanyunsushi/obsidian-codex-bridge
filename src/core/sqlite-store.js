import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createDefaultState, mergeSettings } from "./config.js";

const SCHEMA_VERSION = 2;

export class BridgeSqliteStore {
  constructor(dbPath) {
    this.dbPath = dbPath;
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    this.db = new DatabaseSync(dbPath);
    this.initialize();
  }

  close() {
    this.db?.close();
  }

  initialize() {
    this.db.exec(`
      PRAGMA journal_mode = DELETE;
      PRAGMA busy_timeout = 5000;
      PRAGMA foreign_keys = ON;
      CREATE TABLE IF NOT EXISTS meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        login_name TEXT,
        role TEXT,
        data TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        expires_at TEXT,
        data TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        scope_id TEXT NOT NULL,
        created_at TEXT,
        data TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS qa_records (
        message_id TEXT PRIMARY KEY,
        scope_id TEXT,
        qa_file TEXT,
        risk TEXT,
        data TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS triage_records (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        scope_id TEXT,
        status TEXT,
        created_at TEXT,
        data TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS user_permissions (
        user_id TEXT PRIMARY KEY,
        data TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS history_pins (
        user_id TEXT PRIMARY KEY,
        data TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
      CREATE INDEX IF NOT EXISTS idx_messages_user_created ON messages(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_messages_scope ON messages(scope_id);
      CREATE INDEX IF NOT EXISTS idx_qa_scope ON qa_records(scope_id);
      CREATE INDEX IF NOT EXISTS idx_triage_scope_status ON triage_records(scope_id, status);
      CREATE INDEX IF NOT EXISTS idx_triage_user_created ON triage_records(user_id, created_at DESC);
    `);
    this.db.prepare("INSERT OR REPLACE INTO meta(key, value) VALUES('schema_version', ?)").run(String(SCHEMA_VERSION));
  }

  loadState() {
    return {
      users: this.loadObjectTable("users", "id"),
      sessions: this.loadObjectTable("sessions", "token"),
      messages: this.loadObjectTable("messages", "id"),
      qaRecords: this.loadObjectTable("qa_records", "message_id"),
      triageRecords: this.loadObjectTable("triage_records", "id"),
      userPermissions: this.loadObjectTable("user_permissions", "user_id"),
      historyPins: this.loadObjectTable("history_pins", "user_id"),
    };
  }

  replaceState(state) {
    const next = { ...createDefaultState(), ...(state || {}) };
    this.transaction(() => {
      this.db.exec("DELETE FROM users; DELETE FROM sessions; DELETE FROM messages; DELETE FROM qa_records; DELETE FROM triage_records; DELETE FROM user_permissions; DELETE FROM history_pins;");
      for (const user of Object.values(next.users || {})) this.saveUser(user);
      for (const [token, session] of Object.entries(next.sessions || {})) this.saveSession(token, session);
      for (const message of Object.values(next.messages || {})) this.saveMessage(message);
      for (const [messageId, record] of Object.entries(next.qaRecords || {})) this.saveQaRecord(messageId, record);
      for (const record of Object.values(next.triageRecords || {})) this.saveTriageRecord(record);
      for (const [userId, permission] of Object.entries(next.userPermissions || {})) this.saveUserPermission(userId, permission);
      for (const [userId, pins] of Object.entries(next.historyPins || {})) this.saveHistoryPins(userId, pins);
    });
  }

  saveState(state) {
    this.replaceState(state);
  }

  saveUser(user) {
    if (!user?.id) return;
    this.db.prepare("INSERT OR REPLACE INTO users(id, login_name, role, data) VALUES(?, ?, ?, ?)")
      .run(user.id, user.loginName || "", user.role || "", JSON.stringify(user));
  }

  saveSession(token, session) {
    if (!token || !session?.userId) return;
    this.db.prepare("INSERT OR REPLACE INTO sessions(token, user_id, expires_at, data) VALUES(?, ?, ?, ?)")
      .run(token, session.userId, session.expiresAt || "", JSON.stringify(session));
  }

  saveMessage(message) {
    if (!message?.id) return;
    this.db.prepare("INSERT OR REPLACE INTO messages(id, user_id, scope_id, created_at, data) VALUES(?, ?, ?, ?, ?)")
      .run(message.id, message.userId || "", message.scopeId || "", message.createdAt || "", JSON.stringify(message));
  }

  saveQaRecord(messageId, record) {
    const id = String(messageId || record?.id || "").trim();
    if (!id) return;
    this.db.prepare("INSERT OR REPLACE INTO qa_records(message_id, scope_id, qa_file, risk, data) VALUES(?, ?, ?, ?, ?)")
      .run(id, record?.scopeId || "", record?.qaFile || "", record?.risk || "", JSON.stringify(record || {}));
  }

  saveTriageRecord(record) {
    if (!record?.id) return;
    this.db.prepare("INSERT OR REPLACE INTO triage_records(id, user_id, scope_id, status, created_at, data) VALUES(?, ?, ?, ?, ?, ?)")
      .run(record.id, record.userId || "", record.scopeId || "", record.status || "", record.createdAt || "", JSON.stringify(record));
  }

  saveUserPermission(userId, permission) {
    const id = String(userId || "").trim();
    if (!id) return;
    this.db.prepare("INSERT OR REPLACE INTO user_permissions(user_id, data) VALUES(?, ?)")
      .run(id, JSON.stringify(permission || {}));
  }

  saveHistoryPins(userId, pins) {
    const id = String(userId || "").trim();
    if (!id) return;
    this.db.prepare("INSERT OR REPLACE INTO history_pins(user_id, data) VALUES(?, ?)")
      .run(id, JSON.stringify(pins || {}));
  }

  loadObjectTable(tableName, keyColumn) {
    const rows = this.db.prepare(`SELECT ${keyColumn} AS key, data FROM ${tableName}`).all();
    const result = {};
    for (const row of rows) {
      result[row.key] = JSON.parse(row.data);
    }
    return result;
  }

  transaction(callback) {
    this.db.exec("BEGIN IMMEDIATE;");
    try {
      const result = callback();
      this.db.exec("COMMIT;");
      return result;
    } catch (error) {
      this.db.exec("ROLLBACK;");
      throw error;
    }
  }
}

export function stateHasRows(state) {
  return Object.values(state || {}).some((value) => value && typeof value === "object" && Object.keys(value).length > 0);
}

export function createPluginDataWithSqlite({ pluginData = {}, sqliteState = createDefaultState() } = {}) {
  return {
    settings: mergeSettings(pluginData.settings || {}),
    state: {
      ...createDefaultState(),
      ...(sqliteState || {}),
    },
  };
}
