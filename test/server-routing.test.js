import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("route awaits async handlers so errors become HTTP responses", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");

  assert.match(source, /return await this\.handleAuthRegister\(req, res\)/);
  assert.match(source, /return await this\.handleAuthLogin\(req, res\)/);
  assert.match(source, /return await this\.handleAuthSendVerifyCode\(req, res\)/);
  assert.match(source, /return await this\.handleAuthLogin2FA\(req, res\)/);
  assert.match(source, /return await this\.handleSettings\(req, res\)/);
  assert.match(source, /return await this\.handleAskStream\(req, res\)/);
  assert.match(source, /return await this\.handleRate\(req, res\)/);
  assert.match(source, /return await this\.handleQaConfirm\(req, res\)/);
  assert.match(source, /return await this\.handleQaDismiss\(req, res\)/);
  assert.match(source, /return this\.handleTriageRecords\(req, res\)/);
  assert.match(source, /return await this\.handleTriageAgent\(req, res\)/);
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
  assert.match(source, /return await this\.handleDeleteHistory\(req, res\)/);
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
  assert.match(source, /url\.pathname === "\/api\/triage\/propose"/);
  assert.match(agent[0], /this\.requireRequestUser\(req\)/);
  assert.match(agent[0], /assertUserCanAccessScope/);
  assert.match(agent[0], /buildTriageAgentQuestion/);
  assert.match(agent[0], /buildKnowledgeTriageSkillContext/);
  assert.match(agent[0], /askWithCodexAgent/);
  assert.match(agent[0], /parseTriageAgentDecision/);
  assert.match(agent[0], /normalizeTriageAgentDecision/);
  assert.match(agent[0], /this\.createTriageRecord/);
  assert.match(propose[0], /this\.requireRequestUser\(req\)/);
  assert.match(propose[0], /assertUserCanAccessScope/);
  assert.match(propose[0], /this\.createTriageRecord/);
  assert.match(source, /isAdminUser\(user\) \? "written" : "pending_write"/);
  assert.match(source, /appendTriageInbox/);
  assert.match(confirm[0], /this\.requireAdminUser\(req\)/);
  assert.match(confirm[0], /pending_write/);
  assert.match(confirm[0], /pending_promotion/);
  assert.match(promote[0], /assertUserCanAccessScope/);
  assert.match(promote[0], /record\.userId !== user\.id/);
  assert.match(promote[0], /resolvePromotionTarget\(scope, targetPath\)/);
  assert.match(promote[0], /isAdminUser\(user\)/);
  assert.match(promote[0], /appendTriagePromotion/);
});

test("auth routes are backed by Sub2 instead of local password handlers", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");

  assert.match(source, /loginWithSub2/);
  assert.match(source, /registerWithSub2/);
  assert.match(source, /sendVerifyCodeWithSub2/);
  assert.match(source, /createSub2UserSession/);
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
  assert.match(handleQaConfirm[0], /appendQaRecord/);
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
  const handleHistory = source.match(/handleHistory\(req, res\) \{[\s\S]*?\n  \}\n\n  async handleDeleteHistory/);
  const handleDeleteHistory = source.match(/async handleDeleteHistory\(req, res\) \{[\s\S]*?\n  \}\n\n  publicBackupSettings/);

  assert.match(source, /url\.pathname === "\/api\/history"/);
  assert.match(source, /req\.method === "DELETE"/);
  assert.match(source, /return await this\.handleDeleteHistory\(req, res\)/);
  assert.ok(handleHistory, "handleHistory should exist before publicRequestUser");
  assert.ok(handleDeleteHistory, "handleDeleteHistory should exist before publicBackupSettings");
  assert.match(handleHistory[0], /const user = this\.requireRequestUser\(req\)/);
  assert.match(handleHistory[0], /listUserMessages\(\{ state, settings, user/);
  assert.match(handleHistory[0], /messages: messages\.map\(summaryRecord\)/);
  assert.match(handleDeleteHistory[0], /const user = this\.requireRequestUser\(req\)/);
  assert.match(handleDeleteHistory[0], /normalizeThreadId/);
  assert.match(handleDeleteHistory[0], /listUserThreads\(\{ state, settings, user, limit: Number\.MAX_SAFE_INTEGER \}\)/);
  assert.match(handleDeleteHistory[0], /delete state\.messages\[message\.id\]/);
  assert.match(handleDeleteHistory[0], /await this\.saveAll\(\)/);
  assert.match(handleDeleteHistory[0], /deletedThreadId/);
  assert.match(handleDeleteHistory[0], /threads: threads\.map\(summaryThread\)/);
});

test("ask stream persists a browser thread id and history returns grouped threads", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");
  const handleAskStream = source.match(/async handleAskStream\(req, res\) \{[\s\S]*?\n  \}\n\n  async handleRate/);
  const buildMessage = source.match(/buildMessage\(\{[\s\S]*?\n  \}\n\n  publicSettings/);
  const handleHistory = source.match(/handleHistory\(req, res\) \{[\s\S]*?\n  \}\n\n  async handleDeleteHistory/);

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
