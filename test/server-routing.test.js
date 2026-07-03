import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

test("route awaits async handlers so errors become HTTP responses", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");

  assert.match(source, /return await this\.handleAuthRegister\(req, res\)/);
  assert.match(source, /return await this\.handleAuthLogin\(req, res\)/);
  assert.match(source, /return await this\.handleAuthSendVerifyCode\(req, res\)/);
  assert.match(source, /return await this\.handleAuthLogin2FA\(req, res\)/);
  assert.match(source, /return await this\.handleAuthSub2SSO\(req, res\)/);
  assert.match(source, /return await this\.handleSettings\(req, res\)/);
  assert.match(source, /return await this\.handleAskStream\(req, res\)/);
  assert.match(source, /return await this\.handleRate\(req, res\)/);
  assert.match(source, /return await this\.handleQaConfirm\(req, res\)/);
  assert.match(source, /return await this\.handleQaDismiss\(req, res\)/);
  assert.match(source, /return this\.handleTriageRecords\(req, res\)/);
  assert.match(source, /return await this\.handleTriageAgent\(req, res\)/);
  assert.match(source, /return await this\.handleTriageAgentStream\(req, res\)/);
  assert.match(source, /return await this\.handleTriagePropose\(req, res\)/);
  assert.match(source, /return await this\.handleTriageConfirm\(req, res\)/);
  assert.match(source, /return await this\.handleTriagePromote\(req, res\)/);
  assert.match(source, /return await this\.handleAdminUsers\(req, res\)/);
  assert.match(source, /return await this\.handleAdminUserPermissions\(req, res\)/);
  assert.match(source, /return this\.handleAdminBackup\(req, res\)/);
  assert.match(source, /return await this\.handleAdminBackupSettings\(req, res\)/);
  assert.match(source, /return await this\.handleAdminBackupRun\(req, res\)/);
  assert.match(source, /return await this\.handleAdminBackupScheduleInstall\(req, res\)/);
  assert.match(source, /return this\.handleHistory\(req, res\)/);
  assert.match(source, /return await this\.handlePinHistory\(req, res\)/);
  assert.match(source, /return await this\.handleDeleteHistory\(req, res\)/);
});

test("web shell responses disable browser caching for rebuilt assets", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");

  assert.match(source, /this\.assetVersion = String\(Date\.now\(\)\)/);
  assert.match(source, /indexHtml\(this\.assetVersion\)/);
  assert.match(source, /"Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate"/);
  assert.match(source, /"Pragma": "no-cache"/);
  assert.match(source, /"Expires": "0"/);
});

test("web logo asset is served as png and included in build output", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");
  const build = fs.readFileSync(path.join(import.meta.dirname, "../scripts/build.js"), "utf8");
  const logo = fs.readFileSync(path.join(import.meta.dirname, "../src/web/assets/bridge-logo.png"));

  assert.match(source, /import fs from "node:fs"/);
  assert.match(source, /url\.pathname\.startsWith\("\/assets\/"\)/);
  assert.match(source, /getPluginDir\(\)/);
  assert.match(source, /path\.join\(this\.getPluginDir\(\), "assets"\)/);
  assert.match(source, /"\.png": "image\/png"/);
  assert.match(source, /this\.sendBinary\(res, fs\.readFileSync\(assetPath\), contentTypes\[ext\]/);
  assert.match(source, /sendBinary\(res, body, contentType/);
  assert.match(build, /src\/web\/assets/);
  assert.match(build, /fs\.cpSync\(.*assets.*recursive: true/);
  assert.equal(
    crypto.createHash("sha256").update(logo).digest("hex"),
    "dbd9423322a63efe3cb32097faf474d8ac03fd9db97c53e73fa634df54a31aaa",
  );
});

test("Claude Code Desktop logo thinking animations are copied into project assets and served from the plugin directory", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");
  const build = fs.readFileSync(path.join(import.meta.dirname, "../scripts/build.js"), "utf8");
  const assetFile = path.join(import.meta.dirname, "../src/web/assets/ccd-logo-thinking.js");
  const asset = fs.existsSync(assetFile) ? fs.readFileSync(assetFile, "utf8") : "";
  const gifDir = path.join(import.meta.dirname, "../src/web/assets/ccd-thinking");
  const gifs = fs.existsSync(gifDir) ? fs.readdirSync(gifDir).filter((name) => name.endsWith(".gif")) : [];

  assert.match(source, /url\.pathname\.startsWith\("\/assets\/"\)/);
  assert.match(source, /path\.join\(this\.getPluginDir\(\), "assets"\)/);
  assert.match(source, /"\.js": "application\/javascript; charset=utf-8"/);
  assert.match(source, /const normalizedRoot = path\.resolve\(assetRoot\)/);
  assert.match(source, /!assetPath\.startsWith\(normalizedRoot \+ path\.sep\)/);
  assert.match(build, /src\/web\/assets/);
  for (const key of ["thinking", "waiting", "tickle", "orbiting", "writing", "shimmer", "entrance", "exit"]) {
    assert.match(asset, new RegExp(key + ":\\{svg:'<svg viewBox="), "missing official animation " + key);
  }
  assert.match(asset, /thinking:\{svg:'<svg viewBox="0 0 100 900">/);
  assert.match(asset, /waiting:\{svg:'<svg viewBox="0 0 100 1600">/);
  assert.match(asset, /frameCount:9/);
  assert.match(asset, /frameCount:16/);
  assert.match(asset, /frameCount:18/);
  assert.match(asset, /speed:90/);
  assert.match(asset, /speed:600/);
  assert.doesNotMatch(source, /\/Applications\/Claude\.app/);
  assert.doesNotMatch(source, /CCD_THINKING_ASSETS/);
  assert.doesNotMatch(source, /handleCcdThinkingAsset/);
  assert.doesNotMatch(source, /\/assets\/ccd-thinking\//);
  assert.doesNotMatch(source, /image\/gif/);
  assert.doesNotMatch(source, /ObjectLighthouse|ObjectQuill/);
  assert.doesNotMatch(asset, /cf4ec74fb|c97db5174|ObjectLighthouse|ObjectQuill/);
  assert.equal(gifs.length, 0);
});

test("design-system fonts are bundled and served as font assets", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");
  const styles = fs.readFileSync(path.join(import.meta.dirname, "../src/web/styles.js"), "utf8");
  const fontsDir = path.join(import.meta.dirname, "../src/web/assets/fonts");
  const fonts = fs.readdirSync(fontsDir).filter((name) => name.endsWith(".woff2"));

  assert.match(source, /"\.woff2": "font\/woff2"/);
  assert.match(styles, /\/assets\/fonts\/69971a00a3295036497e1a28_AnthropicSans-Roman-Web\.woff2/);
  assert.match(styles, /\/assets\/fonts\/69971a1551eb6cda0d656e8a_AnthropicSerif-Roman-Web\.woff2/);
  assert.match(styles, /\/assets\/fonts\/69971a2e55d24d61bc045b1a_AnthropicMono-Roman-Web\.woff2/);
  assert.equal(fonts.length, 6);
});

test("triage routes use Sub2 identity, scope checks, and admin confirmation", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");
  const agent = source.match(/async handleTriageAgent\(req, res\) \{[\s\S]*?\n  \}\n\n  async handleTriagePropose/);
  const propose = source.match(/async handleTriagePropose\(req, res\) \{[\s\S]*?\n  \}\n\n  createTriageRecord/);
  const confirm = source.match(/async handleTriageConfirm\(req, res\) \{[\s\S]*?\n  \}\n\n  async handleTriagePromote/);
  const promote = source.match(/async handleTriagePromote\(req, res\) \{[\s\S]*?\n  \}\n\n  buildMessage/);

  assert.ok(agent, "handleTriageAgent should exist");
  assert.ok(propose, "handleTriagePropose should exist");
  assert.ok(confirm, "handleTriageConfirm should exist");
  assert.ok(promote, "handleTriagePromote should exist");
  assert.match(source, /url\.pathname === "\/api\/triage\/records"/);
  assert.match(source, /url\.pathname === "\/api\/triage\/agent"/);
  assert.match(source, /url\.pathname === "\/api\/triage\/agent\/stream"/);
  assert.match(source, /url\.pathname === "\/api\/triage\/propose"/);
  assert.match(source, /req\.method === "PUT" && .*\/api.*triage/);
  assert.match(source, /req\.method === "POST" && .*\/reject/);
  assert.match(source, /req\.method === "POST" && .*\/withdraw/);
  assert.match(source, /req\.method === "DELETE" && .*\/api.*triage/);
  assert.match(agent[0], /this\.requireRequestUser\(req\)/);
  assert.match(agent[0], /assertUserCanAccessScope/);
  assert.match(agent[0], /normalizeThreadId\(body\.threadId\)/);
  assert.match(agent[0], /buildTriageAgentQuestion/);
  assert.match(agent[0], /buildKnowledgeTriageSkillContext/);
  assert.match(agent[0], /askWithCodexAgent/);
  assert.match(agent[0], /parseTriageAgentDecision/);
  assert.match(agent[0], /normalizeTriageAgentDecision/);
  assert.doesNotMatch(agent[0], /evaluateKnowledgeWritePreflight/);
  assert.doesNotMatch(agent[0], /writePreflight\.canWrite/);
  assert.doesNotMatch(agent[0], /this\.createTriageRecord/);
  assert.match(agent[0], /message\.triageDraft = decision/);
  assert.match(agent[0], /draft: decision/);
  assert.match(agent[0], /this\.buildMessage\(\{[\s\S]*mode: "triage"/);
  assert.match(agent[0], /state\.messages\[message\.id\] = message/);
  assert.match(propose[0], /this\.requireRequestUser\(req\)/);
  assert.match(propose[0], /assertUserCanAccessScope/);
  assert.match(propose[0], /evaluateKnowledgeWritePreflight/);
  assert.match(propose[0], /writePreflight\.canWrite/);
  assert.match(propose[0], /this\.createTriageRecord/);
  assert.match(source, /isAdminUser\(user\) \? "written" : "pending_write"/);
  assert.match(source, /appendTriageInbox/);
  assert.match(source, /triageDraft: record\.triageDraft/);
  assert.match(confirm[0], /this\.requireAdminUser\(req\)/);
  assert.match(confirm[0], /pending_write/);
  assert.match(confirm[0], /evaluateKnowledgeWritePreflight/);
  assert.match(confirm[0], /writePreflight\.canWrite/);
  assert.match(confirm[0], /pending_promotion/);
  assert.match(promote[0], /assertUserCanAccessScope/);
  assert.match(promote[0], /record\.userId !== user\.id/);
  assert.match(promote[0], /resolvePromotionTarget\(scope, targetPath\)/);
  assert.match(promote[0], /isAdminUser\(user\)/);
  assert.match(promote[0], /appendTriagePromotion/);
  assert.match(promote[0], /removeTriageInboxEntry/);
  assert.match(source, /async handleTriageUpdate\(req, res\)/);
  assert.match(source, /async handleTriageReject\(req, res\)/);
  assert.match(source, /async handleTriageWithdraw\(req, res\)/);
  assert.match(source, /async handleTriageDelete\(req, res\)/);
});

test("qa confirmation runs duplicate and conflict preflight before writing markdown", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");
  const qaConfirm = source.match(/async handleQaConfirm\(req, res\) \{[\s\S]*?\n  \}\n\n  async handleQaDismiss/);

  assert.ok(qaConfirm, "handleQaConfirm should exist");
  assert.match(source, /buildQaPreflightQuestion/);
  assert.match(source, /parseQaPreflightDecision/);
  assert.match(source, /normalizeQaPreflightDecision/);
  assert.match(qaConfirm[0], /evaluateQaWritePreflight/);
  assert.match(qaConfirm[0], /qaPreflight\.canWrite/);
  assert.match(qaConfirm[0], /body\.force === true/);
  assert.match(qaConfirm[0], /qaPreflight\.forced = true/);
  assert.match(qaConfirm[0], /QA write confirmation requires substantive content/);
  assert.match(qaConfirm[0], /createQaTriageInput/);
  assert.match(qaConfirm[0], /this\.createTriageRecord/);
  assert.match(qaConfirm[0], /sourceType: "qa"/);
  assert.doesNotMatch(qaConfirm[0], /appendQaRecord/);
});

test("triage agent stream emits real progress steps before final draft", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");
  const stream = source.match(/async handleTriageAgentStream\(req, res\) \{[\s\S]*?\n  \}\n\n  async handleTriageAgent/);

  assert.ok(stream, "handleTriageAgentStream should exist");
  assert.match(stream[0], /text\/event-stream/);
  assert.match(stream[0], /write\("triage_step"/);
  assert.match(stream[0], /开始分析/);
  assert.match(stream[0], /检索当前知识范围/);
  assert.match(stream[0], /生成优化表述/);
  assert.match(stream[0], /write\("triage_draft"/);
  assert.match(stream[0], /write\("message"/);
  assert.match(stream[0], /write\("done"/);
  assert.match(stream[0], /onEvent: \(event\) => write\("provider_event"/);
  assert.doesNotMatch(stream[0], /this\.createTriageRecord/);
  assert.doesNotMatch(stream[0], /evaluateKnowledgeWritePreflight/);
});

test("auth routes are backed by Sub2 instead of local password handlers", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");

  assert.match(source, /loginWithSub2/);
  assert.match(source, /registerWithSub2/);
  assert.match(source, /sendVerifyCodeWithSub2/);
  assert.match(source, /verifySub2SSOTicket/);
  assert.match(source, /createSub2UserSession/);
  assert.match(source, /url\.pathname === "\/api\/auth\/sub2-sso"/);
  assert.match(source, /async handleAuthSub2SSO\(req, res\)/);
  assert.match(source, /ticket: body\.ticket/);
  assert.match(source, /createSub2UserSession\(this\.getState\(\), \{ user: auth\.user \}\)/);
  assert.doesNotMatch(source, /createUser\(this\.getState/);
  assert.doesNotMatch(source, /loginUser\(this\.getState/);
});

test("admin user permission routes require Sub2 admin role and ask requests enforce scope access", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");

  assert.match(source, /requireAdminUser\(req\)/);
  assert.match(source, /handleAdminUsers/);
  assert.match(source, /handleAdminUserPermissions/);
  assert.match(source, /assertUserCanAccessScope\(\{ user, state: this\.getState\(\), settings, scopeId: scope\.id \}\)/);
});

test("cloudflare backup admin routes store token in Keychain and never return it", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");
  const getBackup = source.match(/handleAdminBackup\(req, res\) \{[\s\S]*?\n  \}\n\n  async handleAdminBackupSettings/);
  const putBackup = source.match(/async handleAdminBackupSettings\(req, res\) \{[\s\S]*?\n  \}\n\n  async handleAdminBackupRun/);
  const runBackup = source.match(/async handleAdminBackupRun\(req, res\) \{[\s\S]*?\n  \}\n\n  async handleAskStream/);

  assert.match(source, /url\.pathname === "\/api\/admin\/backup"/);
  assert.match(source, /url\.pathname === "\/api\/admin\/backup\/run"/);
  assert.match(source, /url\.pathname === "\/api\/admin\/backup\/schedule\/install"/);
  assert.ok(getBackup, "handleAdminBackup should exist");
  assert.ok(putBackup, "handleAdminBackupSettings should exist");
  assert.ok(runBackup, "handleAdminBackupRun should exist");
  assert.match(getBackup[0], /this\.requireAdminUser\(req\)/);
  assert.match(putBackup[0], /this\.requireAdminUser\(req\)/);
  assert.match(runBackup[0], /this\.requireAdminUser\(req\)/);
  assert.match(getBackup[0], /readSecret/);
  assert.match(putBackup[0], /writeSecret/);
  assert.match(putBackup[0], /deleteSecret/);
  assert.match(runBackup[0], /runCloudflareBackup/);
  assert.match(source, /publicBackupSettings\(settings, token\)/);
  assert.match(source, /hasToken: Boolean\(token\)/);
  assert.doesNotMatch(getBackup[0], /apiToken:/);
  assert.doesNotMatch(putBackup[0], /apiToken:/);
});

test("rating records feedback only and QA write-back requires explicit confirmation", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");
  const handleRate = source.match(/async handleRate\(req, res\) \{[\s\S]*?\n  \}\n\n  async handleQaConfirm/);
  const handleQaConfirm = source.match(/async handleQaConfirm\(req, res\) \{[\s\S]*?\n  \}\n\n  async handleQaDismiss/);
  const handleQaDismiss = source.match(/async handleQaDismiss\(req, res\) \{[\s\S]*?\n  \}\n\n  handleTriageRecords/);

  assert.ok(handleRate, "handleRate should be followed by handleQaConfirm");
  assert.ok(handleQaConfirm, "handleQaConfirm should exist");
  assert.ok(handleQaDismiss, "handleQaDismiss should exist");
  assert.doesNotMatch(handleRate[0], /appendQaRecord/);
  assert.match(handleRate[0], /qaSuggestion: buildQaSuggestion/);
  assert.match(handleQaConfirm[0], /createQaTriageInput/);
  assert.match(handleQaConfirm[0], /state\.triageRecords/);
  assert.doesNotMatch(handleQaConfirm[0], /appendQaRecord/);
  assert.match(handleQaConfirm[0], /knowledgeGap/);
  assert.doesNotMatch(handleQaConfirm[0], /lastUserRating/);
  assert.doesNotMatch(handleQaConfirm[0], /isQaEligible/);
  assert.match(source, /url\.pathname === "\/api\/qa\/confirm"/);
  assert.match(source, /url\.pathname === "\/api\/qa\/dismiss"/);
  assert.match(handleQaDismiss[0], /this\.requireRequestUser\(req\)/);
  assert.match(handleQaDismiss[0], /assertUserCanAccessScope/);
  assert.match(handleQaDismiss[0], /message\.userId !== requestUser\.id && !isAdminUser\(requestUser\)/);
  assert.match(handleQaDismiss[0], /message\.qaDismissed = true/);
  assert.match(handleQaDismiss[0], /message\.qaDismissedAt = new Date\(\)\.toISOString\(\)/);
  assert.match(handleQaDismiss[0], /qaSuggestion: buildQaSuggestion/);
  assert.match(source, /qaDismissed: record\.qaDismissed === true/);
});

test("settings UI does not present rating or complexity as QA capture thresholds", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");

  assert.doesNotMatch(source, /QA minimum stars/);
  assert.doesNotMatch(source, /QA minimum complexity/);
  assert.match(source, /Risk review rating threshold/);
});

test("history route requires login and lists only current user messages", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");
  const handleHistory = source.match(/handleHistory\(req, res\) \{[\s\S]*?\n  \}\n\n  async handlePinHistory/);
  const handlePinHistory = source.match(/async handlePinHistory\(req, res\) \{[\s\S]*?\n  \}\n\n  async handleDeleteHistory/);
  const handleDeleteHistory = source.match(/async handleDeleteHistory\(req, res\) \{[\s\S]*?\n  \}\n\n  publicBackupSettings/);

  assert.match(source, /url\.pathname === "\/api\/history"/);
  assert.match(source, /req\.method === "POST" && \/\^\\\/api\\\/history\\\/\[\^\/\]\+\\\/pin\$\/\.test\(url\.pathname\)/);
  assert.match(source, /req\.method === "DELETE"/);
  assert.match(source, /return await this\.handlePinHistory\(req, res\)/);
  assert.match(source, /return await this\.handleDeleteHistory\(req, res\)/);
  assert.ok(handleHistory, "handleHistory should exist before publicRequestUser");
  assert.ok(handlePinHistory, "handlePinHistory should exist before handleDeleteHistory");
  assert.ok(handleDeleteHistory, "handleDeleteHistory should exist before publicBackupSettings");
  assert.match(handleHistory[0], /const user = this\.requireRequestUser\(req\)/);
  assert.match(handleHistory[0], /listUserMessages\(\{ state, settings, user/);
  assert.match(handleHistory[0], /messages: messages\.map\(summaryRecord\)/);
  assert.match(handlePinHistory[0], /const user = this\.requireRequestUser\(req\)/);
  assert.match(handlePinHistory[0], /normalizeThreadId/);
  assert.match(handlePinHistory[0], /state\.historyPins/);
  assert.match(handlePinHistory[0], /body\.pinned === true/);
  assert.match(handlePinHistory[0], /await this\.saveAll\(\)/);
  assert.match(handlePinHistory[0], /pinnedThreadId/);
  assert.match(handleDeleteHistory[0], /const user = this\.requireRequestUser\(req\)/);
  assert.match(handleDeleteHistory[0], /normalizeThreadId/);
  assert.match(handleDeleteHistory[0], /listUserThreads\(\{ state, settings, user, limit: Number\.MAX_SAFE_INTEGER \}\)/);
  assert.match(handleDeleteHistory[0], /delete state\.messages\[message\.id\]/);
  assert.match(handleDeleteHistory[0], /await this\.saveAll\(\)/);
  assert.match(handleDeleteHistory[0], /deletedThreadId/);
  assert.match(handleDeleteHistory[0], /threads: threads\.map\(summaryThread\)/);
  assert.match(source, /mode: record\.mode \|\| "chat"/);
  assert.match(source, /pinned: thread\.pinned === true/);
  assert.match(source, /pinnedAt: thread\.pinnedAt \|\| null/);
});

test("ask stream persists a browser thread id and history returns grouped threads", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");
  const handleAskStream = source.match(/async handleAskStream\(req, res\) \{[\s\S]*?\n  \}\n\n  async handleRate/);
  const buildMessage = source.match(/buildMessage\(\{[\s\S]*?\n  \}\n\n  publicSettings/);
  const handleHistory = source.match(/handleHistory\(req, res\) \{[\s\S]*?\n  \}\n\n  async handlePinHistory/);

  assert.ok(handleAskStream, "handleAskStream should exist");
  assert.ok(buildMessage, "buildMessage should exist");
  assert.ok(handleHistory, "handleHistory should exist");
  assert.match(source, /listUserThreads/);
  assert.match(handleAskStream[0], /threadId/);
  assert.match(handleAskStream[0], /body\.threadId/);
  assert.match(buildMessage[0], /threadId/);
  assert.match(handleHistory[0], /const threads = listUserThreads/);
  assert.match(handleHistory[0], /threads: threads\.map\(summaryThread\)/);
  assert.match(handleHistory[0], /messages: messages\.map\(summaryRecord\)/);
});

test("chat and triage aborts track the response closing so stop buttons cancel backend work", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");
  const handleAskStream = source.match(/async handleAskStream\(req, res\) \{[\s\S]*?\n  \}\n\n  async handleRate/);
  const handleTriageAgent = source.match(/async handleTriageAgent\(req, res\) \{[\s\S]*?\n  \}\n\n  async handleTriagePropose/);

  assert.ok(handleAskStream, "handleAskStream should exist");
  assert.ok(handleTriageAgent, "handleTriageAgent should exist");
  assert.match(handleAskStream[0], /const controller = new AbortController\(\)/);
  assert.match(handleAskStream[0], /res\.on\("close", \(\) => controller\.abort\(\)\)/);
  assert.match(handleAskStream[0], /signal: controller\.signal/);
  assert.doesNotMatch(handleAskStream[0], /req\.on\("close", \(\) => controller\.abort\(\)\)/);
  assert.match(handleTriageAgent[0], /const controller = new AbortController\(\)/);
  assert.match(handleTriageAgent[0], /res\.on\("close", \(\) => controller\.abort\(\)\)/);
  assert.match(handleTriageAgent[0], /signal: controller\.signal/);
  assert.doesNotMatch(handleTriageAgent[0], /req\.on\("close", \(\) => controller\.abort\(\)\)/);
});

test("plugin persists mutable state in SQLite and keeps settings in plugin JSON", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");

  assert.match(source, /new BridgeSqliteStore\(this\.getSqlitePath\(\)\)/);
  assert.match(source, /this\.store\.replaceState\(pluginData\.state\)/);
  assert.match(source, /if \(stateHasRows\(pluginData\.state\)\) \{/);
  assert.match(source, /this\.saveData\(\{ settings: mergeSettings\(pluginData\.settings \|\| \{\}\) \}\)/);
  assert.match(source, /this\.store\.saveState\(this\.data\.state\)/);
  assert.match(source, /this\.saveData\(\{ settings: this\.data\.settings \}\)/);
  assert.doesNotMatch(source, /mergePluginData/);
});
