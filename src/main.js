import { Plugin, PluginSettingTab, Setting, Notice } from "obsidian";
import http from "node:http";
import crypto from "node:crypto";
import { mergePluginData, mergeSettings } from "./core/config.js";
import { computeComplexity, isQaEligible } from "./core/complexity.js";
import { askWithProvider } from "./core/codex.js";
import { appendQaRecord, appendRiskReview } from "./core/qa.js";
import { searchMarkdownScope } from "./core/search.js";
import { resolveScope } from "./core/scope.js";
import { getUserTrust, recordUserRating, weightedAverage } from "./core/trust.js";
import { indexHtml } from "./web/index.js";
import { stylesCss } from "./web/styles.js";
import { appJs } from "./web/app.js";

class ObsidianCodexBridgePlugin extends Plugin {
  async onload() {
    this.data = mergePluginData((await this.loadData()) || {});
    this.addSettingTab(new BridgeSettingTab(this.app, this));
    this.addRibbonIcon("radio-tower", "Open Obsidian Codex Bridge", () => this.openBridge());
    this.addCommand({ id: "open-bridge", name: "Open bridge web UI", callback: () => this.openBridge() });
    this.addCommand({ id: "restart-bridge-server", name: "Restart bridge server", callback: () => this.restartServerWithNotice() });
    await this.startServer();
  }

  async onunload() {
    await this.stopServer();
  }

  getSettings() {
    return this.data.settings;
  }

  getState() {
    return this.data.state;
  }

  async saveAll() {
    await this.saveData(this.data);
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

  async startServer() {
    const settings = this.getSettings();
    if (!settings.server.enabled) return;
    if (this.server) return;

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
      if (req.method === "GET" && url.pathname === "/") return this.sendText(res, indexHtml(), "text/html; charset=utf-8");
      if (req.method === "GET" && url.pathname === "/styles.css") return this.sendText(res, stylesCss(), "text/css; charset=utf-8");
      if (req.method === "GET" && url.pathname === "/app.js") return this.sendText(res, appJs(), "application/javascript; charset=utf-8");
      if (req.method === "GET" && url.pathname === "/api/health") return this.sendJson(res, { ok: true, service: "obsidian-codex-bridge" });
      if (url.pathname.startsWith("/api/") && !this.authorize(req)) return this.sendJson(res, { error: "Unauthorized" }, 401);
      if (req.method === "GET" && url.pathname === "/api/settings") return this.sendJson(res, this.publicSettings());
      if (req.method === "PUT" && url.pathname === "/api/settings") return this.handleSettings(req, res);
      if (req.method === "GET" && url.pathname === "/api/state") return this.sendJson(res, this.publicState());
      if (req.method === "POST" && url.pathname === "/api/ask/stream") return this.handleAskStream(req, res);
      if (req.method === "POST" && url.pathname === "/api/rate") return this.handleRate(req, res);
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

  async handleSettings(req, res) {
    const body = await readJson(req);
    this.data.settings = mergeSettings({ ...this.getSettings(), ...body });
    await this.saveAll();
    this.sendJson(res, this.publicSettings());
    setTimeout(() => this.restartServerWithNotice(), 30);
  }

  async handleAskStream(req, res) {
    const body = await readJson(req);
    const settings = this.getSettings();
    const scope = resolveScope(settings, body.scopeId || settings.scopes[0]?.id, this.getVaultRoot());
    const question = String(body.question || "").trim();
    const userId = String(body.userId || "anonymous").trim() || "anonymous";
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
    req.on("close", () => controller.abort());

    try {
      const startedAt = Date.now();
      write("ready", { ok: true, scopeId: scope.id, provider: settings.codex.provider });
      const context = searchMarkdownScope({ scope, question, settings });
      write("retrieval", { sources: context.map((item) => item.path) });
      const result = await askWithProvider({
        settings,
        scope,
        question,
        context,
        signal: controller.signal,
        onEvent: (event) => write("provider_event", publicProviderEvent(event)),
      });
      if (controller.signal.aborted) return;
      const message = this.buildMessage({ userId, scope, question, result, startedAt });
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

    const userId = String(body.userId || message.userId || "anonymous").trim() || "anonymous";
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

    const scope = resolveScope(settings, message.scopeId, this.getVaultRoot());
    if (!message.qaFile && isQaEligible({ stars, complexity: message.complexity, settings })) {
      const record = {
        ...message,
        stars,
        averageRating: message.averageRating,
        userTrust: user.trust,
      };
      message.qaFile = appendQaRecord({ scope, settings, record });
      state.qaRecords[message.id] = { ...record, qaFile: message.qaFile };
    } else if (message.qaFile && message.averageRating < settings.qa.minStars) {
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
    this.sendJson(res, { message, user });
  }

  buildMessage({ userId, scope, question, result, startedAt }) {
    return {
      id: `msg_${crypto.randomUUID()}`,
      userId,
      scopeId: scope.id,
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
      users: state.users,
      qaRecords: Object.values(state.qaRecords).map(summaryRecord),
      messages: Object.values(state.messages).slice(-50).map(summaryRecord),
    };
  }

  sendJson(res, data, status = 200) {
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(data));
  }

  sendText(res, data, type) {
    res.writeHead(200, { "Content-Type": type });
    res.end(data);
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
    containerEl.createEl("h2", { text: "Obsidian Codex Bridge" });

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
      .setName("Codex provider")
      .setDesc("Use codex for real answers, mock for UI/rating tests.")
      .addDropdown((dropdown) => dropdown
        .addOption("codex", "codex")
        .addOption("mock", "mock")
        .setValue(settings.codex.provider)
        .onChange(async (value) => this.plugin.updateSettings({ ...settings, codex: { ...settings.codex, provider: value } })));

    new Setting(containerEl)
      .setName("Codex binary")
      .addText((text) => text.setValue(settings.codex.bin).onChange(async (value) => {
        await this.plugin.updateSettings({ ...settings, codex: { ...settings.codex, bin: value.trim() } });
      }));

    new Setting(containerEl)
      .setName("Model")
      .addText((text) => text.setValue(settings.codex.model).onChange(async (value) => {
        await this.plugin.updateSettings({ ...settings, codex: { ...settings.codex, model: value.trim() } });
      }));

    new Setting(containerEl)
      .setName("QA minimum stars")
      .addSlider((slider) => slider.setLimits(1, 5, 1).setValue(settings.qa.minStars).setDynamicTooltip().onChange(async (value) => {
        await this.plugin.updateSettings({ ...settings, qa: { ...settings.qa, minStars: value } });
      }));

    new Setting(containerEl)
      .setName("QA minimum complexity")
      .addSlider((slider) => slider.setLimits(0, 1, 0.05).setValue(settings.qa.minComplexity).setDynamicTooltip().onChange(async (value) => {
        await this.plugin.updateSettings({ ...settings, qa: { ...settings.qa, minComplexity: value } });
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
    userId: record.userId,
    scopeId: record.scopeId,
    question: record.question,
    answer: record.answer,
    sources: record.sources,
    provider: record.provider,
    complexity: record.complexity,
    averageRating: record.averageRating,
    qaFile: record.qaFile,
    risk: record.risk,
    createdAt: record.createdAt,
  };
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
