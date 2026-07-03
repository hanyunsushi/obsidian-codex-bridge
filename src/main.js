import { Plugin, PluginSettingTab, Setting, Notice } from "obsidian";
import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { backupScheduleInfo, installBackupLaunchAgent, normalizeBackupSchedule, scheduleToTime } from "./backup-scheduler.js";
import { runCloudflareBackup } from "./cloudflare-backup.js";
import { mergeSettings } from "./core/config.js";
import { computeComplexity } from "./core/complexity.js";
import { askWithCodexAgent } from "./core/codex-agent.js";
import { listUserMessages, listUserThreads, normalizeThreadId } from "./core/history.js";
import { appendRiskReview } from "./core/qa.js";
import { buildKnowledgeWritePreflightQuestion, buildQaPreflightQuestion, normalizeQaPreflightDecision, parseQaPreflightDecision } from "./core/qa-preflight.js";
import { buildQaSuggestion, isKnowledgeGapMessage, isSubstantiveQaMessage } from "./core/qa-suggestion.js";
import { searchMarkdownScope } from "./core/search.js";
import { resolveScope } from "./core/scope.js";
import { BridgeSqliteStore, createPluginDataWithSqlite, stateHasRows } from "./core/sqlite-store.js";
import { login2FAWithSub2, loginWithSub2, logoutWithSub2, registerWithSub2, sendVerifyCodeWithSub2, verifySub2SSOTicket } from "./core/sub2-auth.js";
import { appendTriageInbox, appendTriagePromotion, normalizeTriageInput, removeTriageInboxEntry, replaceTriageInboxEntry, resolvePromotionTarget } from "./core/triage.js";
import { buildKnowledgeTriageSkillContext, buildTriageAgentQuestion, normalizeTriageAgentDecision, parseTriageAgentDecision } from "./core/triage-agent.js";
import { getUserTrust, recordUserRating, weightedAverage } from "./core/trust.js";
import { deleteSecret, readSecret, writeSecret } from "./secret-store.js";
import {
  assertUserCanAccessScope,
  createSub2UserSession,
  deleteSession,
  findUserBySession,
  getSession,
  isAdminUser,
  listUsersForAdmin,
  publicUser,
  setUserAllowedScopeIds,
} from "./core/users.js";
import { indexHtml } from "./web/index.js";
import { stylesCss } from "./web/styles.js";
import { appJs } from "./web/app.js";

class ObsidianCodexBridgePlugin extends Plugin {
  async onload() {
    const pluginData = (await this.loadData()) || {};
    this.store = new BridgeSqliteStore(this.getSqlitePath());
    let sqliteState = this.store.loadState();
    if (!stateHasRows(sqliteState) && stateHasRows(pluginData.state)) {
      this.store.replaceState(pluginData.state);
      sqliteState = this.store.loadState();
    }
    if (stateHasRows(pluginData.state)) {
      await this.saveData({ settings: mergeSettings(pluginData.settings || {}) });
    }
    this.data = createPluginDataWithSqlite({ pluginData, sqliteState });
    this.addSettingTab(new BridgeSettingTab(this.app, this));
    this.addRibbonIcon("radio-tower", "Open Obsidian Codex Bridge", () => this.openBridge());
    this.addCommand({ id: "open-bridge", name: "Open bridge web UI", callback: () => this.openBridge() });
    this.addCommand({ id: "restart-bridge-server", name: "Restart bridge server", callback: () => this.restartServerWithNotice() });
    await this.startServer();
  }

  async onunload() {
    await this.stopServer();
    this.store?.close();
  }

  getSettings() {
    return this.data.settings;
  }

  getState() {
    return this.data.state;
  }

  async saveAll() {
    this.store.saveState(this.data.state);
    await this.saveData({ settings: this.data.settings });
  }

  async updateSettings(next) {
    this.data.settings = mergeSettings(next);
    await this.saveAll();
    await this.restartServerWithNotice();
  }

  async restartServerWithNotice() {
    await this.stopServer();
    await this.startServer();
    new Notice("Obsidian Codex Bridge server restarted.");
  }

  async openBridge() {
    const settings = this.getSettings();
    const url = `http://${settings.server.host}:${settings.server.port}`;
    window.open(url);
  }

  getVaultRoot() {
    const adapter = this.app.vault.adapter;
    if (typeof adapter.getBasePath === "function") return adapter.getBasePath();
    throw Object.assign(new Error("This plugin requires a desktop vault with a local filesystem path."), { status: 500 });
  }

  getSqlitePath() {
    return path.join(this.getPluginDir(), "bridge.sqlite");
  }

  getPluginDir() {
    return path.join(this.getVaultRoot(), ".obsidian", "plugins", this.manifest.id);
  }

  async startServer() {
    const settings = this.getSettings();
    if (!settings.server.enabled) return;
    if (this.server) return;
    this.assetVersion = String(Date.now());

    this.server = http.createServer((req, res) => this.route(req, res));
    await new Promise((resolve, reject) => {
      this.server.once("error", reject);
      this.server.listen(settings.server.port, settings.server.host, () => {
        this.server.off("error", reject);
        resolve();
      });
    });
    console.log(`Obsidian Codex Bridge listening on http://${settings.server.host}:${settings.server.port}`);
  }

  async stopServer() {
    if (!this.server) return;
    const server = this.server;
    this.server = null;
    await new Promise((resolve) => server.close(resolve));
  }

  async route(req, res) {
    try {
      const url = new URL(req.url || "/", "http://127.0.0.1");
      if (req.method === "GET" && url.pathname === "/") return this.sendText(res, indexHtml(this.assetVersion), "text/html; charset=utf-8");
      if (req.method === "GET" && url.pathname === "/styles.css") return this.sendText(res, stylesCss(), "text/css; charset=utf-8");
      if (req.method === "GET" && url.pathname === "/app.js") return this.sendText(res, appJs(), "application/javascript; charset=utf-8");
      if (req.method === "GET" && url.pathname.startsWith("/assets/")) return this.sendAsset(res, url.pathname);
      if (req.method === "GET" && url.pathname === "/api/health") return this.sendJson(res, { ok: true, service: "obsidian-codex-bridge" });
      if (url.pathname.startsWith("/api/") && !this.authorize(req)) return this.sendJson(res, { error: "Unauthorized" }, 401);
      if (req.method === "GET" && url.pathname === "/api/auth/me") return this.handleAuthMe(req, res);
      if (req.method === "POST" && url.pathname === "/api/auth/send-verify-code") return await this.handleAuthSendVerifyCode(req, res);
      if (req.method === "POST" && url.pathname === "/api/auth/register") return await this.handleAuthRegister(req, res);
      if (req.method === "POST" && url.pathname === "/api/auth/login") return await this.handleAuthLogin(req, res);
      if (req.method === "POST" && url.pathname === "/api/auth/login/2fa") return await this.handleAuthLogin2FA(req, res);
      if (req.method === "POST" && url.pathname === "/api/auth/sub2-sso") return await this.handleAuthSub2SSO(req, res);
      if (req.method === "POST" && url.pathname === "/api/auth/logout") return await this.handleAuthLogout(req, res);
      if (req.method === "GET" && url.pathname === "/api/settings") return this.sendJson(res, this.publicSettings());
      if (req.method === "PUT" && url.pathname === "/api/settings") return await this.handleSettings(req, res);
      if (req.method === "GET" && url.pathname === "/api/admin/users") return await this.handleAdminUsers(req, res);
      if (req.method === "PUT" && /^\/api\/admin\/users\/[^/]+\/permissions$/.test(url.pathname)) return await this.handleAdminUserPermissions(req, res);
      if (req.method === "GET" && url.pathname === "/api/admin/backup") return this.handleAdminBackup(req, res);
      if (req.method === "PUT" && url.pathname === "/api/admin/backup") return await this.handleAdminBackupSettings(req, res);
      if (req.method === "POST" && url.pathname === "/api/admin/backup/run") return await this.handleAdminBackupRun(req, res);
      if (req.method === "POST" && url.pathname === "/api/admin/backup/schedule/install") return await this.handleAdminBackupScheduleInstall(req, res);
      if (req.method === "GET" && url.pathname === "/api/state") return this.sendJson(res, this.publicState());
      if (req.method === "GET" && url.pathname === "/api/history") return this.handleHistory(req, res);
      if (req.method === "POST" && /^\/api\/history\/[^/]+\/pin$/.test(url.pathname)) return await this.handlePinHistory(req, res);
      if (req.method === "DELETE" && /^\/api\/history\/[^/]+$/.test(url.pathname)) return await this.handleDeleteHistory(req, res);
      if (req.method === "POST" && url.pathname === "/api/ask/stream") return await this.handleAskStream(req, res);
      if (req.method === "POST" && url.pathname === "/api/rate") return await this.handleRate(req, res);
      if (req.method === "POST" && url.pathname === "/api/qa/confirm") return await this.handleQaConfirm(req, res);
      if (req.method === "POST" && url.pathname === "/api/qa/dismiss") return await this.handleQaDismiss(req, res);
      if (req.method === "GET" && url.pathname === "/api/triage/records") return this.handleTriageRecords(req, res);
      if (req.method === "POST" && url.pathname === "/api/triage/agent/stream") return await this.handleTriageAgentStream(req, res);
      if (req.method === "POST" && url.pathname === "/api/triage/agent") return await this.handleTriageAgent(req, res);
      if (req.method === "POST" && url.pathname === "/api/triage/propose") return await this.handleTriagePropose(req, res);
      if (req.method === "PUT" && /^\/api\/triage\/[^/]+$/.test(url.pathname)) return await this.handleTriageUpdate(req, res);
      if (req.method === "POST" && /^\/api\/triage\/[^/]+\/reject$/.test(url.pathname)) return await this.handleTriageReject(req, res);
      if (req.method === "POST" && /^\/api\/triage\/[^/]+\/withdraw$/.test(url.pathname)) return await this.handleTriageWithdraw(req, res);
      if (req.method === "DELETE" && /^\/api\/triage\/[^/]+$/.test(url.pathname)) return await this.handleTriageDelete(req, res);
      if (req.method === "POST" && /^\/api\/triage\/[^/]+\/confirm$/.test(url.pathname)) return await this.handleTriageConfirm(req, res);
      if (req.method === "POST" && /^\/api\/triage\/[^/]+\/promote$/.test(url.pathname)) return await this.handleTriagePromote(req, res);
      return this.sendJson(res, { error: "Not found" }, 404);
    } catch (error) {
      this.sendJson(res, { error: error.message || "Internal error" }, error.status || 500);
    }
  }

  authorize(req) {
    const token = this.getSettings().server.token;
    if (!token) return true;
    return req.headers.authorization === `Bearer ${token}`;
  }

  getRequestUser(req) {
    return findUserBySession(this.getState(), getSessionToken(req));
  }

  requireRequestUser(req) {
    const user = this.getRequestUser(req);
    if (!user) throw Object.assign(new Error("Login required."), { status: 401 });
    return user;
  }

  requireAdminUser(req) {
    const user = this.requireRequestUser(req);
    if (!isAdminUser(user)) throw Object.assign(new Error("Admin permission required."), { status: 403 });
    return user;
  }

  async handleAuthMe(req, res) {
    this.sendJson(res, { user: this.publicRequestUser(this.getRequestUser(req)) });
  }

  async handleAuthRegister(req, res) {
    const body = await readJson(req);
    const auth = await registerWithSub2({
      baseUrl: this.getSettings().sub2.baseUrl,
      email: body.email,
      password: body.password,
      verifyCode: body.verifyCode,
      turnstileToken: body.turnstileToken,
      promoCode: body.promoCode,
      invitationCode: body.invitationCode,
      affCode: body.affCode,
    });
    const result = createSub2UserSession(this.getState(), auth);
    result.user = this.publicRequestUser(this.getState().users[result.user.id]);
    await this.saveAll();
    this.sendJson(res, result, 201);
  }

  async handleAuthLogin(req, res) {
    const body = await readJson(req);
    const auth = await loginWithSub2({
      baseUrl: this.getSettings().sub2.baseUrl,
      email: body.email,
      password: body.password,
      turnstileToken: body.turnstileToken,
    });
    if (auth?.requires_2fa) {
      return this.sendJson(res, {
        requires_2fa: true,
        tempToken: auth.temp_token,
        userEmailMasked: auth.user_email_masked,
      });
    }
    const result = createSub2UserSession(this.getState(), auth);
    result.user = this.publicRequestUser(this.getState().users[result.user.id]);
    await this.saveAll();
    this.sendJson(res, result);
  }

  async handleAuthLogin2FA(req, res) {
    const body = await readJson(req);
    const auth = await login2FAWithSub2({
      baseUrl: this.getSettings().sub2.baseUrl,
      tempToken: body.tempToken,
      totpCode: body.totpCode,
    });
    const result = createSub2UserSession(this.getState(), auth);
    result.user = this.publicRequestUser(this.getState().users[result.user.id]);
    await this.saveAll();
    this.sendJson(res, result);
  }

  async handleAuthSub2SSO(req, res) {
    const body = await readJson(req);
    const auth = await verifySub2SSOTicket({
      baseUrl: this.getSettings().sub2.baseUrl,
      ticket: body.ticket,
    });
    const result = createSub2UserSession(this.getState(), { user: auth.user });
    result.user = this.publicRequestUser(this.getState().users[result.user.id]);
    await this.saveAll();
    this.sendJson(res, result);
  }

  async handleAuthSendVerifyCode(req, res) {
    const body = await readJson(req);
    const result = await sendVerifyCodeWithSub2({
      baseUrl: this.getSettings().sub2.baseUrl,
      email: body.email,
      turnstileToken: body.turnstileToken,
    });
    this.sendJson(res, result);
  }

  async handleAuthLogout(req, res) {
    const token = getSessionToken(req);
    const session = getSession(this.getState(), token);
    if (session) {
      await logoutWithSub2({
        baseUrl: this.getSettings().sub2.baseUrl,
        refreshToken: session.sub2?.refreshToken,
      }).catch(() => null);
      deleteSession(this.getState(), token);
    }
    await this.saveAll();
    this.sendJson(res, { ok: true });
  }

  async handleSettings(req, res) {
    const body = await readJson(req);
    this.data.settings = mergeSettings({ ...this.getSettings(), ...body });
    await this.saveAll();
    this.sendJson(res, this.publicSettings());
    setTimeout(() => this.restartServerWithNotice(), 30);
  }

  async handleAdminUsers(req, res) {
    this.requireAdminUser(req);
    this.sendJson(res, {
      users: listUsersForAdmin({ state: this.getState(), settings: this.getSettings() }),
      scopes: this.getSettings().scopes.map((scope) => ({
        id: scope.id,
        label: scope.label || scope.id,
        path: scope.path || "",
        description: scope.description || "",
      })),
    });
  }

  async handleAdminUserPermissions(req, res) {
    this.requireAdminUser(req);
    const url = new URL(req.url || "/", "http://127.0.0.1");
    const match = url.pathname.match(/^\/api\/admin\/users\/([^/]+)\/permissions$/);
    if (!match) throw Object.assign(new Error("Invalid admin permission route."), { status: 404 });
    const body = await readJson(req);
    const userId = decodeURIComponent(match[1]);
    const permission = setUserAllowedScopeIds({
      state: this.getState(),
      userId,
      scopeIds: body.scopeIds,
      settings: this.getSettings(),
    });
    await this.saveAll();
    const user = this.getState().users[userId];
    this.sendJson(res, {
      user: {
        ...publicUser(user),
        allowedScopeIds: listUsersForAdmin({ state: this.getState(), settings: this.getSettings() })
          .find((item) => item.id === userId)?.allowedScopeIds || permission.scopeIds,
        hasExplicitPermissions: true,
      },
    });
  }

  handleAdminBackup(req, res) {
    this.requireAdminUser(req);
    const settings = this.getSettings().cloudflareBackup;
    const token = readSecret({ service: settings.keychainService });
    this.sendJson(res, this.publicBackupSettings(settings, token));
  }

  async handleAdminBackupSettings(req, res) {
    this.requireAdminUser(req);
    const body = await readJson(req);
    const current = this.getSettings().cloudflareBackup;
    const next = {
      ...current,
      accountId: String(body.accountId || "").trim(),
      bucket: String(body.bucket || current.bucket || "obsidian-codex-bridge-backup").trim(),
      repoPath: String(body.repoPath || current.repoPath || "/Users/hinaw/obsidian-codex-bridge").trim(),
      schedule: normalizeBackupSchedule(body.schedule || current.schedule),
    };
    if (!next.bucket) throw Object.assign(new Error("Backup bucket is required."), { status: 400 });
    if (String(body.apiToken || "").trim()) {
      writeSecret({ service: current.keychainService, value: String(body.apiToken).trim() });
    }
    if (body.clearToken === true) {
      deleteSecret({ service: current.keychainService });
    }
    this.data.settings = mergeSettings({ ...this.getSettings(), cloudflareBackup: next });
    await this.saveAll();
    const token = readSecret({ service: next.keychainService });
    this.sendJson(res, this.publicBackupSettings(next, token));
  }

  async handleAdminBackupRun(req, res) {
    this.requireAdminUser(req);
    const body = await readJson(req);
    const settings = this.getSettings().cloudflareBackup;
    const apiToken = readSecret({ service: settings.keychainService });
    const result = await runCloudflareBackup({
      accountId: settings.accountId,
      apiToken,
      bucket: settings.bucket,
      vaultRoot: this.getVaultRoot(),
      repoPath: settings.repoPath,
      dryRun: body.dryRun === true,
      keepLocal: false,
    });
    this.sendJson(res, result);
  }

  async handleAdminBackupScheduleInstall(req, res) {
    this.requireAdminUser(req);
    const body = await readJson(req);
    const settings = this.getSettings();
    const current = settings.cloudflareBackup;
    const next = {
      ...current,
      schedule: normalizeBackupSchedule(body.schedule || current.schedule),
    };
    if (!next.schedule.enabled) {
      throw Object.assign(new Error("请先开启每日自动上传。"), { status: 400 });
    }
    const installed = installBackupLaunchAgent({
      repoPath: next.repoPath,
      schedule: next.schedule,
    });
    next.schedule = {
      ...next.schedule,
      lastInstalledAt: new Date().toISOString(),
      launchAgentPath: installed.launchAgentPath,
      logPath: installed.logPath,
    };
    this.data.settings = mergeSettings({ ...settings, cloudflareBackup: next });
    await this.saveAll();
    const token = readSecret({ service: next.keychainService });
    this.sendJson(res, {
      ...this.publicBackupSettings(next, token),
      installed,
      message: `已安装每日 ${scheduleToTime(next.schedule)} 自动上传任务。`,
    });
  }

  async handleAskStream(req, res) {
    const body = await readJson(req);
    const settings = this.getSettings();
    const scope = resolveScope(settings, body.scopeId || settings.scopes[0]?.id, this.getVaultRoot());
    const question = String(body.question || "").trim();
    const user = this.requireRequestUser(req);
    assertUserCanAccessScope({ user, state: this.getState(), settings, scopeId: scope.id });
    const userId = user.id;
    const threadId = normalizeThreadId(body.threadId) || `thread_${crypto.randomUUID()}`;
    if (!question) throw Object.assign(new Error("Question is required"), { status: 400 });

    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    const write = (event, data) => writeSse(res, event, data);
    let heartbeat = setInterval(() => write("ping", { at: new Date().toISOString() }), 10000);
    const controller = new AbortController();
    res.on("close", () => controller.abort());

    try {
      const startedAt = Date.now();
      write("ready", { ok: true, scopeId: scope.id, provider: "codex-ai-agent" });
      const context = searchMarkdownScope({ scope, question, settings });
      write("retrieval", { sources: context.map((item) => item.path) });
      const result = await askWithCodexAgent({
        app: this.app,
        settings,
        scope,
        question,
        context,
        signal: controller.signal,
        onEvent: (event) => write("provider_event", publicProviderEvent(event)),
      });
      if (controller.signal.aborted) return;
      const message = this.buildMessage({ userId, scope, question, result, startedAt, threadId });
      this.data.state.messages[message.id] = message;
      await this.saveAll();
      write("message", message);
      write("done", { ok: true });
      res.end();
    } catch (error) {
      if (!controller.signal.aborted) {
        write("error", { error: error.message || "Internal error" });
        res.end();
      }
    } finally {
      clearInterval(heartbeat);
    }
  }

  async handleRate(req, res) {
    const body = await readJson(req);
    const settings = this.getSettings();
    const state = this.getState();
    const message = state.messages[body.messageId];
    if (!message) throw Object.assign(new Error("Message not found"), { status: 404 });
    const stars = Number(body.stars);
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
      throw Object.assign(new Error("Stars must be an integer from 1 to 5"), { status: 400 });
    }

    const requestUser = this.requireRequestUser(req);
    const userId = requestUser.id;
    const scope = resolveScope(settings, message.scopeId, this.getVaultRoot());
    assertUserCanAccessScope({ user: requestUser, state, settings, scopeId: scope.id });
    const currentAverage = message.averageRating ?? stars;
    const user = recordUserRating(state, { userId, stars, comparisonAverage: currentAverage }, settings);
    const rating = {
      userId,
      stars,
      weight: getUserTrust(state, userId, settings),
      createdAt: new Date().toISOString(),
    };
    message.ratings.push(rating);
    message.averageRating = weightedAverage(message.ratings);
    message.updatedAt = new Date().toISOString();

    if (message.qaFile && message.averageRating < settings.qa.minStars) {
      message.risk = "rating_dropped";
      const record = { ...message };
      const riskFile = appendRiskReview({
        scope,
        settings,
        record,
        reason: `average rating dropped to ${message.averageRating}`,
      });
      state.qaRecords[message.id] = { ...state.qaRecords[message.id], risk: message.risk, riskFile };
    }

    await this.saveAll();
    this.sendJson(res, {
      message,
      user: this.publicRequestUser(user),
      qaSuggestion: buildQaSuggestion({ message }),
    });
  }

  async handleQaConfirm(req, res) {
    const body = await readJson(req);
    const settings = this.getSettings();
    const state = this.getState();
    const message = state.messages[body.messageId];
    if (!message) throw Object.assign(new Error("Message not found"), { status: 404 });

    const requestUser = this.requireRequestUser(req);
    const userId = requestUser.id;
    const scope = resolveScope(settings, message.scopeId, this.getVaultRoot());
    assertUserCanAccessScope({ user: requestUser, state, settings, scopeId: scope.id });

    const knowledgeGap = isKnowledgeGapMessage(message);
    if (!knowledgeGap) throw Object.assign(new Error("QA write confirmation is only available for knowledge gaps."), { status: 400 });
    if (!isSubstantiveQaMessage(message)) {
      throw Object.assign(new Error("QA write confirmation requires substantive content."), { status: 400 });
    }

    const user = state.users[userId];
    const userRating = message.ratings.slice().reverse().find((rating) => rating.userId === userId);
    const force = body.force === true;
    let triageRecord = message.qaTriageRecordId ? state.triageRecords?.[message.qaTriageRecordId] : null;
    if (!message.qaTriageRecordId) {
      const qaPreflight = await this.evaluateQaWritePreflight({ message, scope, settings });
      message.qaPreflight = qaPreflight;
      if (!qaPreflight.canWrite) {
        if (!force) {
          message.updatedAt = new Date().toISOString();
          await this.saveAll();
          throw Object.assign(new Error(`QA 写入已拦截：${qaPreflight.reason}`), { status: 409 });
        }
        qaPreflight.forced = true;
        qaPreflight.forcedBy = userId;
        qaPreflight.forcedAt = new Date().toISOString();
      }
      const input = createQaTriageInput({
        message,
        user: requestUser,
        sourceType: "qa",
        userRating,
        userTrust: user?.trust ?? getUserTrust(state, userId, settings),
        qaPreflight,
      });
      triageRecord = this.createTriageRecord({ user: requestUser, scope, settings, input });
      if (!state.triageRecords) state.triageRecords = {};
      state.triageRecords[triageRecord.id] = triageRecord;
      message.qaTriageRecordId = triageRecord.id;
      message.updatedAt = new Date().toISOString();
    }

    await this.saveAll();
    this.sendJson(res, {
      message: summaryRecord(message),
      qaRecord: triageRecord ? summaryTriageRecord(triageRecord) : null,
      triageRecord: triageRecord ? summaryTriageRecord(triageRecord) : null,
      user: this.publicRequestUser(user),
    });
  }

  async evaluateQaWritePreflight({ message, scope, settings }) {
    const question = `${message.question || ""}\n${message.answer || ""}`.trim();
    const context = searchMarkdownScope({ scope, question, settings });
    const result = await askWithCodexAgent({
      app: this.app,
      settings,
      scope,
      question: buildQaPreflightQuestion({ scope, message, context }),
      context,
    });
    return {
      ...normalizeQaPreflightDecision(parseQaPreflightDecision(result.answer)),
      provider: result.provider,
    };
  }

  async handleQaDismiss(req, res) {
    const body = await readJson(req);
    const settings = this.getSettings();
    const state = this.getState();
    const message = state.messages[body.messageId];
    if (!message) throw Object.assign(new Error("Message not found"), { status: 404 });

    const requestUser = this.requireRequestUser(req);
    const scope = resolveScope(settings, message.scopeId, this.getVaultRoot());
    assertUserCanAccessScope({ user: requestUser, state, settings, scopeId: scope.id });
    if (message.userId !== requestUser.id && !isAdminUser(requestUser)) {
      throw Object.assign(new Error("User cannot dismiss QA prompt for this message."), { status: 403 });
    }

    message.qaDismissed = true;
    message.qaDismissedAt = new Date().toISOString();
    message.updatedAt = message.qaDismissedAt;
    await this.saveAll();
    this.sendJson(res, {
      message: summaryRecord(message),
      qaSuggestion: buildQaSuggestion({ message }),
    });
  }

  handleTriageRecords(req, res) {
    const user = this.requireRequestUser(req);
    const state = this.getState();
    const settings = this.getSettings();
    const records = Object.values(state.triageRecords || {})
      .filter((record) => canSeeTriageRecord({ record, user, state, settings }))
      .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")))
      .slice(0, 100)
      .map(summaryTriageRecord);
    this.sendJson(res, { records, isAdmin: isAdminUser(user) });
  }

  async handleTriageAgentStream(req, res) {
    const body = await readJson(req);
    const settings = this.getSettings();
    const state = this.getState();
    const user = this.requireRequestUser(req);
    const scope = resolveScope(settings, body.scopeId || settings.scopes[0]?.id, this.getVaultRoot());
    assertUserCanAccessScope({ user, state, settings, scopeId: scope.id });
    const input = String(body.message || "").trim();
    const threadId = normalizeThreadId(body.threadId) || `thread_${crypto.randomUUID()}`;
    if (!input) throw Object.assign(new Error("Triage agent message is required."), { status: 400 });

    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    const write = (event, data) => writeSse(res, event, data);
    const heartbeat = setInterval(() => write("ping", { at: new Date().toISOString() }), 10000);
    const controller = new AbortController();
    res.on("close", () => controller.abort());

    try {
      const startedAt = Date.now();
      write("ready", { ok: true, scopeId: scope.id, provider: "codex-ai-agent" });
      write("triage_step", {
        key: "intent",
        label: "开始分析",
        detail: `收到 ${input.length} 个字符，按 Creepee 知识分诊规则判断是否值得记录。`,
      });
      const scopeContext = searchMarkdownScope({ scope, question: input, settings });
      write("triage_step", {
        key: "scopeCheck",
        label: "检索当前知识范围",
        detail: scopeContext.length
          ? `在 ${scope.name || scope.id} 中命中 ${scopeContext.length} 个候选片段：${scopeContext.map((item) => item.path).slice(0, 3).join("；")}`
          : `在 ${scope.name || scope.id} 中未命中直接候选片段，将按新增知识处理。`,
      });
      const context = [
        buildKnowledgeTriageSkillContext(),
        ...scopeContext,
      ];
      const question = buildTriageAgentQuestion({ input, scope, user, isAdmin: isAdminUser(user) });
      write("triage_step", {
        key: "draft",
        label: "生成优化表述",
        detail: "正在让 Creepee 输出可记录版本、原文版本、风险和入箱建议。",
      });
      const result = await askWithCodexAgent({
        app: this.app,
        settings,
        scope,
        question,
        context,
        signal: controller.signal,
        onEvent: (event) => write("provider_event", publicProviderEvent(event)),
      });
      if (controller.signal.aborted) return;
      const decision = normalizeTriageAgentDecision({
        decision: parseTriageAgentDecision(result.answer),
        fallbackReply: result.answer,
        input,
        source: `Knowledge Triage: ${user.displayName || user.loginName || user.id}`,
      });

      const message = this.buildMessage({
        userId: user.id,
        scope,
        question: input,
        result: {
          answer: decision.reply,
          sources: result.sources || [],
          provider: result.provider,
        },
        startedAt,
        threadId,
        mode: "triage",
        qaSuggestion: { knowledgeGap: false, canConfirm: false, dismissed: false, reason: "triage_mode" },
      });
      message.triageRecordId = null;
      message.triageDraft = decision;
      state.messages[message.id] = message;
      await this.saveAll();

      const summary = summaryRecord(message);
      write("triage_draft", {
        reply: decision.reply,
        decision,
        draft: decision,
        record: null,
        message: summary,
        sources: result.sources || [],
        provider: result.provider,
      });
      write("message", summary);
      write("done", { ok: true });
      res.end();
    } catch (error) {
      if (!controller.signal.aborted) {
        write("error", { error: error.message || "Internal error" });
        res.end();
      }
    } finally {
      clearInterval(heartbeat);
    }
  }

  async handleTriageAgent(req, res) {
    const body = await readJson(req);
    const settings = this.getSettings();
    const state = this.getState();
    const user = this.requireRequestUser(req);
    const scope = resolveScope(settings, body.scopeId || settings.scopes[0]?.id, this.getVaultRoot());
    assertUserCanAccessScope({ user, state, settings, scopeId: scope.id });
    const input = String(body.message || "").trim();
    const threadId = normalizeThreadId(body.threadId) || `thread_${crypto.randomUUID()}`;
    if (!input) throw Object.assign(new Error("Triage agent message is required."), { status: 400 });
    const controller = new AbortController();
    res.on("close", () => controller.abort());

    const startedAt = Date.now();
    const context = [
      buildKnowledgeTriageSkillContext(),
      ...searchMarkdownScope({ scope, question: input, settings }),
    ];
    const question = buildTriageAgentQuestion({ input, scope, user, isAdmin: isAdminUser(user) });
    const result = await askWithCodexAgent({
      app: this.app,
      settings,
      scope,
      question,
      context,
      signal: controller.signal,
    });
    if (controller.signal.aborted) return;
    const decision = normalizeTriageAgentDecision({
      decision: parseTriageAgentDecision(result.answer),
      fallbackReply: result.answer,
      input,
      source: `Knowledge Triage: ${user.displayName || user.loginName || user.id}`,
    });

    const message = this.buildMessage({
      userId: user.id,
      scope,
      question: input,
      result: {
        answer: decision.reply,
        sources: result.sources || [],
        provider: result.provider,
      },
      startedAt,
      threadId,
      mode: "triage",
      qaSuggestion: { knowledgeGap: false, canConfirm: false, dismissed: false, reason: "triage_mode" },
    });
    message.triageRecordId = null;
    message.triageDraft = decision;
    state.messages[message.id] = message;
    await this.saveAll();

    this.sendJson(res, {
      reply: decision.reply,
      decision,
      draft: decision,
      record: null,
      message: summaryRecord(message),
      sources: result.sources || [],
      provider: result.provider,
    });
  }

  async handleTriagePropose(req, res) {
    const body = await readJson(req);
    const settings = this.getSettings();
    const state = this.getState();
    const user = this.requireRequestUser(req);
    const scope = resolveScope(settings, body.scopeId || settings.scopes[0]?.id, this.getVaultRoot());
    assertUserCanAccessScope({ user, state, settings, scopeId: scope.id });
    const input = normalizeTriageInput(body, settings);
    const writePreflight = await this.evaluateKnowledgeWritePreflight({ scope, settings, input });
    input.writePreflight = writePreflight;
    if (!writePreflight.canWrite) {
      throw Object.assign(new Error(`知识写入已拦截：${writePreflight.reason}`), { status: 409 });
    }
    const record = this.createTriageRecord({ user, scope, settings, input });
    if (!state.triageRecords) state.triageRecords = {};
    state.triageRecords[record.id] = record;
    await this.saveAll();
    this.sendJson(res, { record: summaryTriageRecord(record), message: record.status === "written" ? "已写入收件箱。" : "已提交管理员确认。" }, 201);
  }

  createTriageRecord({ user, scope, settings, input }) {
    const now = new Date().toISOString();
    const normalized = normalizeTriageInput(input, settings);
    const record = {
      id: `triage_${crypto.randomUUID()}`,
      userId: user.id,
      userName: user.displayName || user.loginName || user.id,
      scopeId: scope.id,
      status: isAdminUser(user) ? "written" : "pending_write",
      ...normalized,
      inboxFile: null,
      promotionTarget: null,
      promotionFile: null,
      createdAt: now,
      updatedAt: now,
    };

    if (isAdminUser(user)) {
      record.inboxFile = appendTriageInbox({ scope, settings, record });
      record.confirmedBy = user.id;
      record.confirmedAt = now;
    }

    return record;
  }

  async handleTriageUpdate(req, res) {
    const body = await readJson(req);
    const state = this.getState();
    const settings = this.getSettings();
    const user = this.requireRequestUser(req);
    const record = this.getTriageRecordFromPath(req, /^\/api\/triage\/([^/]+)$/);
    const scope = resolveScope(settings, record.scopeId, this.getVaultRoot());
    assertUserCanAccessScope({ user, state, settings, scopeId: scope.id });
    if (!isAdminUser(user) && record.userId !== user.id) {
      throw Object.assign(new Error("User is not allowed to edit this triage record."), { status: 403 });
    }
    if (record.status === "promoted" || record.status === "deleted") {
      throw Object.assign(new Error("Promoted or deleted triage records cannot be edited."), { status: 400 });
    }

    const input = normalizeTriageInput(body, settings);
    record.content = input.content;
    record.usage = input.usage;
    record.source = input.source;
    record.tag = input.tag;
    record.maturity = input.maturity;
    if (record.status === "written" && record.inboxFile) {
      const result = replaceTriageInboxEntry({ scope, settings, record });
      record.inboxFile = result.file;
    }
    record.updatedAt = new Date().toISOString();
    await this.saveAll();
    this.sendJson(res, { record: summaryTriageRecord(record), message: "已更新 triage 记录。" });
  }

  async handleTriageReject(req, res) {
    const body = await readJson(req);
    const admin = this.requireAdminUser(req);
    const record = this.getTriageRecordFromPath(req, /^\/api\/triage\/([^/]+)\/reject$/);
    const now = new Date().toISOString();
    if (record.status === "pending_write") {
      record.status = "rejected";
      record.rejectedBy = admin.id;
      record.rejectedAt = now;
      record.rejectionReason = String(body.reason || "").trim();
    } else if (record.status === "pending_promotion") {
      record.status = "written";
      record.rejectedBy = admin.id;
      record.rejectedAt = now;
      record.rejectionReason = String(body.reason || "").trim();
    } else {
      throw Object.assign(new Error("Only pending triage records can be rejected."), { status: 400 });
    }
    record.updatedAt = now;
    await this.saveAll();
    this.sendJson(res, { record: summaryTriageRecord(record), message: "已驳回。" });
  }

  async handleTriageWithdraw(req, res) {
    const user = this.requireRequestUser(req);
    const state = this.getState();
    const settings = this.getSettings();
    const record = this.getTriageRecordFromPath(req, /^\/api\/triage\/([^/]+)\/withdraw$/);
    const scope = resolveScope(settings, record.scopeId, this.getVaultRoot());
    assertUserCanAccessScope({ user, state, settings, scopeId: scope.id });
    if (!isAdminUser(user) && record.userId !== user.id) {
      throw Object.assign(new Error("User is not allowed to withdraw this triage record."), { status: 403 });
    }
    if (record.status !== "pending_write" && record.status !== "pending_promotion") {
      throw Object.assign(new Error("Only pending triage records can be withdrawn."), { status: 400 });
    }
    const now = new Date().toISOString();
    if (record.status === "pending_promotion") {
      record.status = "written";
      record.promotionTarget = null;
      record.promotionNote = "";
      record.promotionRequestedBy = null;
      record.promotionRequestedAt = null;
    } else {
      record.status = "withdrawn";
    }
    record.withdrawnBy = user.id;
    record.withdrawnAt = now;
    record.updatedAt = now;
    await this.saveAll();
    this.sendJson(res, { record: summaryTriageRecord(record), message: "已撤回。" });
  }

  async handleTriageDelete(req, res) {
    const admin = this.requireAdminUser(req);
    const record = this.getTriageRecordFromPath(req, /^\/api\/triage\/([^/]+)$/);
    const removed = removeTriageInboxEntry({ record });
    record.status = "deleted";
    record.deletedBy = admin.id;
    record.deletedAt = new Date().toISOString();
    record.inboxRemoval = removed;
    record.updatedAt = record.deletedAt;
    await this.saveAll();
    this.sendJson(res, { record: summaryTriageRecord(record), message: removed.removed ? "已删除记录和 inbox 条目。" : "已删除记录。" });
  }

  async handleTriageConfirm(req, res) {
    const admin = this.requireAdminUser(req);
    const state = this.getState();
    const settings = this.getSettings();
    const url = new URL(req.url || "/", "http://127.0.0.1");
    const id = decodeURIComponent(url.pathname.match(/^\/api\/triage\/([^/]+)\/confirm$/)?.[1] || "");
    const record = state.triageRecords?.[id];
    if (!record) throw Object.assign(new Error("Triage record not found."), { status: 404 });
    const scope = resolveScope(settings, record.scopeId, this.getVaultRoot());
    const now = new Date().toISOString();

    if (record.status === "pending_write") {
      const writePreflight = await this.evaluateKnowledgeWritePreflight({ scope, settings, input: record });
      record.writePreflight = writePreflight;
      if (!writePreflight.canWrite) {
        record.updatedAt = now;
        await this.saveAll();
        throw Object.assign(new Error(`知识写入已拦截：${writePreflight.reason}`), { status: 409 });
      }
      record.inboxFile = appendTriageInbox({ scope, settings, record });
      record.status = "written";
      record.confirmedBy = admin.id;
      record.confirmedAt = now;
    } else if (record.status === "pending_promotion") {
      record.promotionFile = appendTriagePromotion({ scope, record, targetPath: record.promotionTarget, adminUser: admin });
      record.inboxRemoval = removeTriageInboxEntry({ record });
      record.status = "promoted";
      record.promotionConfirmedBy = admin.id;
      record.promotionConfirmedAt = now;
    } else {
      throw Object.assign(new Error("This triage record is not waiting for confirmation."), { status: 400 });
    }

    record.updatedAt = now;
    await this.saveAll();
    this.sendJson(res, { record: summaryTriageRecord(record), message: "管理员确认完成。" });
  }

  async evaluateKnowledgeWritePreflight({ scope, settings, input }) {
    const candidate = normalizeTriageInput(input, settings);
    const question = [candidate.content, candidate.usage, candidate.source, candidate.tag].filter(Boolean).join("\n");
    const context = searchMarkdownScope({ scope, question, settings });
    const result = await askWithCodexAgent({
      app: this.app,
      settings,
      scope,
      question: buildKnowledgeWritePreflightQuestion({
        scope,
        candidate: {
          type: candidate.sourceType || "knowledge-triage",
          ...candidate,
        },
        context,
      }),
      context,
    });
    return {
      ...normalizeQaPreflightDecision(parseQaPreflightDecision(result.answer)),
      provider: result.provider,
    };
  }

  async handleTriagePromote(req, res) {
    const body = await readJson(req);
    const state = this.getState();
    const settings = this.getSettings();
    const user = this.requireRequestUser(req);
    const url = new URL(req.url || "/", "http://127.0.0.1");
    const id = decodeURIComponent(url.pathname.match(/^\/api\/triage\/([^/]+)\/promote$/)?.[1] || "");
    const record = state.triageRecords?.[id];
    if (!record) throw Object.assign(new Error("Triage record not found."), { status: 404 });
    const scope = resolveScope(settings, record.scopeId, this.getVaultRoot());
    assertUserCanAccessScope({ user, state, settings, scopeId: scope.id });
    if (!isAdminUser(user) && record.userId !== user.id) {
      throw Object.assign(new Error("User is not allowed to promote this triage record."), { status: 403 });
    }
    if (record.status !== "written") throw Object.assign(new Error("Only written triage records can be promoted."), { status: 400 });
    const targetPath = String(body.targetPath || "").trim();
    resolvePromotionTarget(scope, targetPath);
    const now = new Date().toISOString();

    if (isAdminUser(user)) {
      record.promotionTarget = targetPath;
      record.promotionFile = appendTriagePromotion({ scope, record, targetPath, adminUser: user });
      record.inboxRemoval = removeTriageInboxEntry({ record });
      record.status = "promoted";
      record.promotionRequestedBy = user.id;
      record.promotionRequestedAt = now;
      record.promotionConfirmedBy = user.id;
      record.promotionConfirmedAt = now;
    } else {
      record.status = "pending_promotion";
      record.promotionTarget = targetPath;
      record.promotionNote = String(body.note || "").trim();
      record.promotionRequestedBy = user.id;
      record.promotionRequestedAt = now;
    }

    record.updatedAt = now;
    await this.saveAll();
    this.sendJson(res, { record: summaryTriageRecord(record), message: record.status === "promoted" ? "已晋升到正式文档。" : "已提交管理员确认晋升。" });
  }

  getTriageRecordFromPath(req, pattern) {
    const url = new URL(req.url || "/", "http://127.0.0.1");
    const id = decodeURIComponent(url.pathname.match(pattern)?.[1] || "");
    const record = this.getState().triageRecords?.[id];
    if (!record) throw Object.assign(new Error("Triage record not found."), { status: 404 });
    return record;
  }

  buildMessage({ userId, scope, question, result, startedAt, threadId, mode = "chat", qaSuggestion = null }) {
    const message = {
      id: `msg_${crypto.randomUUID()}`,
      threadId,
      userId,
      scopeId: scope.id,
      mode,
      question,
      answer: result.answer,
      sources: result.sources,
      provider: result.provider,
      complexity: computeComplexity({ question, answer: result.answer, sources: result.sources }),
      createdAt: new Date().toISOString(),
      elapsedMs: Date.now() - startedAt,
      ratings: [],
      averageRating: null,
      qaFile: null,
      risk: null,
    };
    message.qaSuggestion = qaSuggestion || buildQaSuggestion({ message });
    return message;
  }

  publicSettings() {
    const settings = this.getSettings();
    return {
      ...settings,
      server: { ...settings.server, token: settings.server.token ? "********" : "" },
    };
  }

  publicState() {
    const state = this.getState();
    return {
      users: Object.fromEntries(Object.entries(state.users).map(([id, user]) => [id, publicUser(user)])),
      qaRecords: Object.values(state.qaRecords).map(summaryRecord),
    };
  }

  handleHistory(req, res) {
    const user = this.requireRequestUser(req);
    const state = this.getState();
    const settings = this.getSettings();
    const messages = listUserMessages({ state, settings, user, limit: 50 });
    const threads = listUserThreads({ state, settings, user, limit: 50 });
    this.sendJson(res, {
      threads: threads.map(summaryThread),
      messages: messages.map(summaryRecord),
    });
  }

  async handlePinHistory(req, res) {
    const user = this.requireRequestUser(req);
    const body = await readJson(req);
    const url = new URL(req.url || "/", "http://127.0.0.1");
    const match = url.pathname.match(/^\/api\/history\/([^/]+)\/pin$/);
    const threadId = normalizeThreadId(decodeURIComponent(match?.[1] || ""));
    if (!threadId) throw Object.assign(new Error("Invalid history thread id."), { status: 400 });

    const state = this.getState();
    const settings = this.getSettings();
    const thread = listUserThreads({ state, settings, user, limit: Number.MAX_SAFE_INTEGER })
      .find((item) => item.id === threadId);
    if (!thread) throw Object.assign(new Error("History thread not found."), { status: 404 });

    if (!state.historyPins) state.historyPins = {};
    if (!state.historyPins[user.id]) state.historyPins[user.id] = {};
    if (body.pinned === true) {
      state.historyPins[user.id][threadId] = new Date().toISOString();
    } else {
      delete state.historyPins[user.id][threadId];
    }
    await this.saveAll();

    const messages = listUserMessages({ state, settings, user, limit: 50 });
    const threads = listUserThreads({ state, settings, user, limit: 50 });
    this.sendJson(res, {
      pinnedThreadId: threadId,
      pinned: body.pinned === true,
      threads: threads.map(summaryThread),
      messages: messages.map(summaryRecord),
    });
  }

  async handleDeleteHistory(req, res) {
    const user = this.requireRequestUser(req);
    const url = new URL(req.url || "/", "http://127.0.0.1");
    const threadId = normalizeThreadId(decodeURIComponent(url.pathname.slice("/api/history/".length)));
    if (!threadId) throw Object.assign(new Error("Invalid history thread id."), { status: 400 });

    const state = this.getState();
    const settings = this.getSettings();
    const thread = listUserThreads({ state, settings, user, limit: Number.MAX_SAFE_INTEGER })
      .find((item) => item.id === threadId);
    if (!thread) throw Object.assign(new Error("History thread not found."), { status: 404 });

    let deleted = 0;
    for (const message of thread.messages || []) {
      if (message.userId === user.id && state.messages?.[message.id]) {
        delete state.messages[message.id];
        deleted += 1;
      }
    }

    if (!deleted) throw Object.assign(new Error("History thread not found."), { status: 404 });
    await this.saveAll();

    const messages = listUserMessages({ state, settings, user, limit: 50 });
    const threads = listUserThreads({ state, settings, user, limit: 50 });
    this.sendJson(res, {
      deletedThreadId: threadId,
      deletedCount: deleted,
      threads: threads.map(summaryThread),
      messages: messages.map(summaryRecord),
    });
  }

  publicBackupSettings(settings, token) {
    return {
      accountId: settings.accountId || "",
      bucket: settings.bucket || "",
      repoPath: settings.repoPath || "",
      hasToken: Boolean(token),
      keychainService: settings.keychainService,
      schedule: backupScheduleInfo({ repoPath: settings.repoPath, schedule: settings.schedule }),
    };
  }

  publicRequestUser(user) {
    if (!user) return null;
    return {
      ...publicUser(user),
      allowedScopeIds: listUsersForAdmin({ state: this.getState(), settings: this.getSettings() })
        .find((item) => item.id === user.id)?.allowedScopeIds || [],
    };
  }

  sendJson(res, data, status = 200) {
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(data));
  }

  sendText(res, data, type) {
    res.writeHead(200, {
      "Content-Type": type,
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      "Pragma": "no-cache",
      "Expires": "0",
    });
    res.end(data);
  }

  sendBinary(res, body, contentType) {
    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": body.length,
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      "Pragma": "no-cache",
      "Expires": "0",
    });
    res.end(body);
  }

  sendAsset(res, pathname) {
    const rel = decodeURIComponent(pathname.replace(/^\/assets\//, ""));
    const assetRoot = path.join(this.getPluginDir(), "assets");
    const assetPath = path.resolve(assetRoot, rel);
    const normalizedRoot = path.resolve(assetRoot);
    if (!assetPath.startsWith(normalizedRoot + path.sep)) return this.sendJson(res, { error: "Not found" }, 404);
    if (!fs.existsSync(assetPath) || !fs.statSync(assetPath).isFile()) return this.sendJson(res, { error: "Not found" }, 404);
    const ext = path.extname(assetPath).toLowerCase();
    const contentTypes = {
      ".js": "application/javascript; charset=utf-8",
      ".png": "image/png",
      ".woff2": "font/woff2",
    };
    return this.sendBinary(res, fs.readFileSync(assetPath), contentTypes[ext] || "application/octet-stream");
  }
}

class BridgeSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    const settings = this.plugin.getSettings();
    containerEl.empty();
    containerEl.addClass("obsidian-codex-bridge-settings");
    containerEl.createEl("h2", { text: "Obsidian Codex Bridge", cls: "obsidian-codex-bridge-settings-title" });

    new Setting(containerEl)
      .setName("Server")
      .setDesc(`Current URL: http://${settings.server.host}:${settings.server.port}`)
      .addToggle((toggle) => toggle.setValue(settings.server.enabled).onChange(async (value) => {
        await this.plugin.updateSettings({ ...settings, server: { ...settings.server, enabled: value } });
      }));

    new Setting(containerEl)
      .setName("Port")
      .addText((text) => text.setValue(String(settings.server.port)).onChange(async (value) => {
        const port = Number(value);
        if (Number.isInteger(port) && port > 0) {
          await this.plugin.updateSettings({ ...settings, server: { ...settings.server, port } });
        }
      }));

    new Setting(containerEl)
      .setName("API token")
      .setDesc("Optional Bearer token for /api endpoints. Leave empty for localhost-only convenience.")
      .addText((text) => text.setPlaceholder("optional").setValue(settings.server.token).onChange(async (value) => {
        await this.plugin.updateSettings({ ...settings, server: { ...settings.server, token: value.trim() } });
      }));

    new Setting(containerEl)
      .setName("Codex Agent plugin ID")
      .setDesc("Bridge answers are delegated to this enabled Obsidian plugin via bridgeAsk().")
      .addText((text) => text.setValue(settings.agent.pluginId).onChange(async (value) => {
        await this.plugin.updateSettings({ ...settings, agent: { ...settings.agent, pluginId: value.trim() || "codex-ai-agent" } });
      }));

    new Setting(containerEl)
      .setName("Sub2 API base URL")
      .setDesc("Used for login, registration, and user identity. Include /api/v1 or leave it as the default local runtime.")
      .addText((text) => text.setValue(settings.sub2.baseUrl).onChange(async (value) => {
        await this.plugin.updateSettings({ ...settings, sub2: { ...settings.sub2, baseUrl: value.trim() || "http://127.0.0.1:8080/api/v1" } });
      }));

    new Setting(containerEl)
      .setName("Sub2 frontend URL")
      .setDesc("Used by the web UI for the external registration/login shortcut.")
      .addText((text) => text.setValue(settings.sub2.frontendUrl).onChange(async (value) => {
        await this.plugin.updateSettings({ ...settings, sub2: { ...settings.sub2, frontendUrl: value.trim() || "http://127.0.0.1:8080" } });
      }));

    new Setting(containerEl)
      .setName("Risk review rating threshold")
      .setDesc("Captured QA records get a risk-review note if their average rating later drops below this value. QA capture prompts are based only on missing retrieval sources.")
      .addSlider((slider) => slider.setLimits(1, 5, 1).setValue(settings.qa.minStars).setDynamicTooltip().onChange(async (value) => {
        await this.plugin.updateSettings({ ...settings, qa: { ...settings.qa, minStars: value } });
      }));

    containerEl.createEl("h3", { text: "Scopes" });
    const area = containerEl.createEl("textarea", {
      cls: "obsidian-codex-bridge-scopes",
      attr: { rows: "8" },
    });
    area.value = JSON.stringify(settings.scopes, null, 2);
    new Setting(containerEl)
      .setName("Save scopes JSON")
      .setDesc("Each scope needs id, label, path, and optional description.")
      .addButton((button) => button.setButtonText("Save").setCta().onClick(async () => {
        try {
          const scopes = JSON.parse(area.value);
          if (!Array.isArray(scopes)) throw new Error("Scopes must be an array");
          await this.plugin.updateSettings({ ...settings, scopes });
          new Notice("Scopes saved.");
          this.display();
        } catch (error) {
          new Notice(`Invalid scopes JSON: ${error.message}`);
        }
      }));
  }
}

function summaryRecord(record) {
  return {
    id: record.id,
    threadId: record.threadId,
    userId: record.userId,
    scopeId: record.scopeId,
    mode: record.mode || "chat",
    question: record.question,
    answer: record.answer,
    sources: record.sources,
    provider: record.provider,
    complexity: record.complexity,
    elapsedMs: record.elapsedMs,
    averageRating: record.averageRating,
    qaFile: record.qaFile,
    qaTriageRecordId: record.qaTriageRecordId,
    qaPreflight: record.qaPreflight,
    qaDismissed: record.qaDismissed === true,
    qaDismissedAt: record.qaDismissedAt,
    risk: record.risk,
    triageDraft: record.triageDraft,
    triageRecordId: record.triageRecordId,
    createdAt: record.createdAt,
    qaSuggestion: buildQaSuggestion({ message: record }),
  };
}

function summaryThread(thread) {
  return {
    id: thread.id,
    title: thread.title,
    scopeId: thread.scopeId,
    createdAt: thread.createdAt,
    updatedAt: thread.updatedAt,
    messageCount: thread.messageCount,
    mode: thread.mode || "chat",
    pinned: thread.pinned === true,
    pinnedAt: thread.pinnedAt || null,
    messages: thread.messages.map(summaryRecord),
  };
}

function summaryTriageRecord(record) {
  return {
    id: record.id,
    userId: record.userId,
    userName: record.userName,
    scopeId: record.scopeId,
    status: record.status,
    content: record.content,
    originalContent: record.originalContent,
    optimizedContent: record.optimizedContent,
    usage: record.usage,
    source: record.source,
    sourceType: record.sourceType,
    sourceMessageId: record.sourceMessageId,
    triageChoice: record.triageChoice,
    triageDraft: record.triageDraft,
    process: record.process,
    tag: record.tag,
    maturity: record.maturity,
    writePreflight: record.writePreflight,
    qaPreflight: record.qaPreflight,
    qaMeta: record.qaMeta,
    inboxFile: record.inboxFile,
    promotionTarget: record.promotionTarget,
    promotionFile: record.promotionFile,
    promotionNote: record.promotionNote,
    confirmedBy: record.confirmedBy,
    confirmedAt: record.confirmedAt,
    rejectedBy: record.rejectedBy,
    rejectedAt: record.rejectedAt,
    rejectionReason: record.rejectionReason,
    withdrawnBy: record.withdrawnBy,
    withdrawnAt: record.withdrawnAt,
    deletedBy: record.deletedBy,
    deletedAt: record.deletedAt,
    inboxRemoval: record.inboxRemoval,
    promotionConfirmedBy: record.promotionConfirmedBy,
    promotionConfirmedAt: record.promotionConfirmedAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

function createQaTriageInput({ message, user, sourceType, userRating, userTrust, qaPreflight }) {
  const question = String(message.question || "").trim();
  const answer = String(message.answer || "").trim();
  const sources = Array.isArray(message.sources) && message.sources.length ? message.sources.join("；") : "无";
  return {
    sourceType: sourceType || "qa",
    sourceMessageId: message.id,
    content: [
      `Q: ${question || "未命名问题"}`,
      "",
      `A: ${answer || "未生成答案"}`,
    ].join("\n"),
    usage: "聊天问答触发的知识库空白沉淀；后续回答同义问题前，应先核查该条目是否已被管理员确认、修订或晋升。",
    source: `QA 确认：${user?.displayName || user?.loginName || user?.id || "unknown"}`,
    tag: "#问答沉淀",
    maturity: "observed",
    qaPreflight,
    qaMeta: {
      question,
      answer,
      sources,
      provider: message.provider || "",
      complexity: message.complexity,
      stars: userRating?.stars ?? "unrated",
      averageRating: message.averageRating,
      userTrust,
      createdAt: message.createdAt,
    },
  };
}

function canSeeTriageRecord({ record, user, state, settings }) {
  if (isAdminUser(user)) return true;
  if (record.userId !== user.id) return false;
  try {
    assertUserCanAccessScope({ user, state, settings, scopeId: record.scopeId });
    return true;
  } catch {
    return false;
  }
}

function publicProviderEvent(event) {
  return {
    type: event?.type,
    title: event?.title,
    detail: event?.detail,
    delta: event?.delta || event?.markdown || "",
  };
}

function writeSse(res, event, data) {
  if (res.writableEnded || res.destroyed) return;
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

function getSessionToken(req) {
  return String(req.headers["x-bridge-session"] || "").trim();
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
      if (body.length > 2 * 1024 * 1024) reject(Object.assign(new Error("Request body too large"), { status: 413 }));
    });
    req.on("end", () => {
      if (!body.trim()) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(Object.assign(new Error("Invalid JSON"), { status: 400 }));
      }
    });
    req.on("error", reject);
  });
}

export default ObsidianCodexBridgePlugin;
