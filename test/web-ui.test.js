import test from "node:test";
import assert from "node:assert/strict";
import { indexHtml } from "../src/web/index.js";
import { appJs } from "../src/web/app.js";
import { stylesCss } from "../src/web/styles.js";

test("web UI exposes Sub2-backed auth controls instead of local account wording", () => {
  const html = indexHtml();
  const js = appJs();

  assert.match(html, /Creeperxco 登录/);
  assert.match(html, /id="loginEmail"/);
  assert.match(html, /id="registerPanel" hidden/);
  assert.match(html, /id="verifyCode"/);
  assert.match(html, /id="sendVerifyCode"/);
  assert.match(html, /id="showRegister"/);
  assert.match(html, /id="showLogin"[^>]*hidden/);
  assert.match(html, /id="openSub2Register"/);
  assert.match(html, /id="totpPanel" hidden/);
  assert.match(js, /authMode: "login"/);
  assert.match(js, /setAuthMode/);
  assert.match(js, /\/api\/auth\/send-verify-code/);
  assert.match(js, /requires_2fa/);
  assert.doesNotMatch(html + js, /本地用户/);
  assert.doesNotMatch(html, />用户名</);
});

test("sidebar keeps one account entry and supports collapsed icon rail", () => {
  const html = indexHtml();
  const styles = stylesCss();

  assert.match(html, /id="sidebarFooter"[^>]*data-account-entry/);
  assert.match(html, /id="accountBtn"[^>]*aria-label="账号菜单"/);
  assert.doesNotMatch(html, /id="settingsBtn"/);
  assert.match(html, /id="collapseBtn"[^>]*aria-label="折叠侧边栏"[^>]*title="折叠侧边栏"/);
  assert.match(html, /data-view="chat"[^>]*title="聊天"/);
  assert.match(html, /data-view="scope"[^>]*title="知识范围"/);
  assert.match(html, /data-view="qa"[^>]*title="QA 沉淀"/);
  assert.match(html, /data-view="triage"[^>]*title="Knowledge Triage"/);
  assert.match(html, /data-view="accounts"[^>]*title="账号管理"/);
  assert.doesNotMatch(html, /<span class="nav-text">用户<\/span>/);
  assert.match(styles, /app-shell\.sidebar-collapsed \.sidebar-footer/);
});

test("sidebar collapse control uses hamburger icon and is hidden inside mobile drawer", () => {
  const html = indexHtml();
  const styles = stylesCss();

  assert.match(html, /id="collapseBtn"[\s\S]*M4 7h16M4 12h16M4 17h16/);
  assert.doesNotMatch(html, /M9 6 3 12l6 6M4 12h17/);
  assert.match(styles, /@media \(max-width: 900px\)[\s\S]*\.sidebar \.collapse-btn\s*\{[\s\S]*display: none;/);
  assert.match(styles, /@media \(max-width: 900px\)[\s\S]*\.sidebar-top\s*\{[\s\S]*grid-template-columns: 42px minmax\(0, 1fr\);/);
});

test("knowledge scope controls live in a route page instead of a permanent sidebar card", () => {
  const html = indexHtml();
  const js = appJs();
  const styles = stylesCss();

  assert.doesNotMatch(html, /id="scopeCard"/);
  assert.match(html, /id="scopePanel"/);
  assert.match(html, /data-view="scope"[^>]*title="知识范围"/);
  assert.match(js, /scopePanel: document\.getElementById\("scopePanel"\)/);
  assert.match(js, /setRoute\("scope"\)/);
  assert.match(styles, /#scopePanel #reload\s*\{[^}]*margin-top: 16px;/s);
});

test("sidebar route pages do not duplicate navigation with return chat buttons", () => {
  const html = indexHtml();
  const js = appJs();

  assert.doesNotMatch(html, /返回聊天/);
  assert.doesNotMatch(html, /class="route-back"/);
  assert.doesNotMatch(html, /id="(?:scope|qa|triage|accounts|backup)BackBtn"/);
  assert.doesNotMatch(js, /(?:scope|qa|triage|accounts|backup)BackBtn/);
});

test("account management route lets Sub2 admins manage user scope permissions", () => {
  const html = indexHtml();
  const js = appJs();

  assert.match(html, /data-view="accounts"[^>]*title="账号管理"/);
  assert.match(html, /id="accountsPanel"/);
  assert.match(html, /id="accountsList"/);
  assert.match(js, /accountsPanel: document\.getElementById\("accountsPanel"\)/);
  assert.match(js, /accountsList: document\.getElementById\("accountsList"\)/);
  assert.match(js, /view === "accounts"/);
  assert.match(js, /\/api\/admin\/users/);
  assert.match(js, /function renderAccountsList/);
});

test("backup route lets Sub2 admins configure and run Cloudflare R2 backups", () => {
  const html = indexHtml();
  const js = appJs();
  const styles = stylesCss();

  assert.match(html, /data-view="backup"[^>]*title="灾备"/);
  assert.match(html, /id="backupPanel"/);
  assert.match(html, /id="backupForm"/);
  assert.match(html, /id="backupAccountId"/);
  assert.match(html, /id="backupBucket"/);
  assert.match(html, /id="backupApiToken"/);
  assert.match(html, /id="backupRepoPath"/);
  assert.match(html, /id="backupSaveBtn"/);
  assert.match(html, /id="backupDryRunBtn"/);
  assert.match(html, /id="backupRunBtn"/);
  assert.match(js, /backupPanel: document\.getElementById\("backupPanel"\)/);
  assert.match(js, /view === "backup"/);
  assert.match(js, /\/api\/admin\/backup/);
  assert.match(js, /\/api\/admin\/backup\/run/);
  assert.match(js, /function loadBackupSettings/);
  assert.match(js, /function runBackup/);
  assert.match(js, /clearToken/);
  assert.match(styles, /\.backup-result/);
});

test("backup route exposes daily Cloudflare R2 schedule controls", () => {
  const html = indexHtml();
  const js = appJs();
  const styles = stylesCss();

  assert.match(html, /id="backupScheduleEnabled"/);
  assert.match(html, /class="switch-ui"/);
  assert.match(html, /id="backupScheduleTime"/);
  assert.match(html, /id="backupInstallScheduleBtn"/);
  assert.match(html, /id="backupScheduleInfo"/);
  assert.match(js, /backupScheduleEnabled: document\.getElementById\("backupScheduleEnabled"\)/);
  assert.match(js, /backupScheduleTime: document\.getElementById\("backupScheduleTime"\)/);
  assert.match(js, /\/api\/admin\/backup\/schedule\/install/);
  assert.match(js, /function installBackupSchedule/);
  assert.match(styles, /\.switch-ui/);
  assert.match(styles, /\.switch-ui::after/);
  assert.match(styles, /input:checked \+ \.switch-ui/);
});

test("knowledge triage route has a soft chat-style UI and admin confirmation flow", () => {
  const html = indexHtml();
  const js = appJs();
  const styles = stylesCss();

  assert.match(html, /data-view="triage"[^>]*title="Knowledge Triage"/);
  assert.match(html, /id="triagePanel"/);
  assert.match(html, /<h1>Knowledge Triage<\/h1>/);
  assert.doesNotMatch(html + js, /Codex Triage/);
  assert.match(html, /knowledge-triage/);
  assert.match(html, /id="triageAgentForm"/);
  assert.match(html, /id="triageAgentInput"/);
  assert.match(html, /id="triageAgentThread"/);
  assert.match(html, /id="triageList"/);
  assert.match(html, /id="triageReloadBtn"/);
  assert.doesNotMatch(html, /id="triageContent"/);
  assert.doesNotMatch(html, /id="triageMaturity"/);
  assert.match(js, /triagePanel: document\.getElementById\("triagePanel"\)/);
  assert.match(js, /triageAgentInput: document\.getElementById\("triageAgentInput"\)/);
  assert.match(js, /view === "triage"/);
  assert.match(js, /\/api\/triage\/records/);
  assert.match(js, /\/api\/triage\/agent/);
  assert.match(js, /\/api\/triage\/" \+ encodeURIComponent\(id\) \+ "\/confirm/);
  assert.match(js, /\/api\/triage\/" \+ encodeURIComponent\(id\) \+ "\/promote/);
  assert.match(js, /Knowledge Triage 正在分诊/);
  assert.doesNotMatch(html + js, /Hermes/i);
  assert.match(styles, /\.triage-list/);
  assert.match(styles, /\.triage-chat-shell/);
  assert.match(styles, /\.triage-agent-thread/);
  assert.match(styles, /\.triage-agent-message/);
  assert.match(styles, /\.triage-agent-composer/);
  assert.match(styles, /\.triage-send-btn/);
  assert.match(styles, /\.triage-promote/);
});

test("composer policy control opens a menu instead of writing a chat message", () => {
  const html = indexHtml();
  const js = appJs();

  assert.match(html, /id="policyBtn"[^>]*aria-haspopup="menu"[^>]*aria-expanded="false"/);
  assert.match(html, /id="policyMenu"[^>]*role="menu"[^>]*hidden/);
  assert.match(js, /function togglePolicyMenu/);
  assert.doesNotMatch(js, /policyBtn\.addEventListener\("click", \(\) => \{\s*showSystemMessage/s);
});

test("empty home view can scroll internally on squeezed viewports without body scrolling", () => {
  const html = indexHtml();
  const js = appJs();
  const styles = stylesCss();

  assert.match(html, /class="chat-area is-empty" id="chatView"/);
  assert.match(js, /chatView\.classList\.add\("is-empty"\)/);
  assert.match(js, /chatView\.classList\.remove\("is-empty"\)/);
  assert.match(styles, /html,\s*\n\s*body\s*\{[\s\S]*overflow: hidden;/);
  assert.match(styles, /\.chat-area\.is-empty \.messages\s*\{[^}]*overflow-y: auto;/s);
  assert.match(styles, /@media \(max-height: 720px\)[\s\S]*\.chat-area\.is-empty \.empty-state/s);
});

test("login success shows a toast notification", () => {
  const html = indexHtml();
  const js = appJs();
  const styles = stylesCss();

  assert.match(html, /id="toastRegion"[^>]*aria-live="polite"/);
  assert.match(js, /toastRegion: document\.getElementById\("toastRegion"\)/);
  assert.match(js, /function showToast/);
  assert.match(js, /showToast\("登录成功"/);
  assert.match(styles, /\.toast-region/);
  assert.match(styles, /\.toast\.show/);
});

test("knowledge-gap answers show explicit QA write confirmation without rating thresholds", () => {
  const js = appJs();
  const styles = stylesCss();

  assert.match(js, /function renderQaSuggestion/);
  assert.match(js, /检测到知识库空白，是否将本 Q&A 写入知识库/);
  assert.match(js, /\/api\/qa\/confirm/);
  assert.match(js, /\/api\/qa\/dismiss/);
  assert.match(js, /message\?\.qaDismissed === true/);
  assert.match(js, /suggestion\?\.dismissed === true/);
  assert.match(js, /state\.messages = state\.messages\.map/);
  assert.match(js, /qaSuggestion/);
  assert.match(js, /renderQaSuggestion\(assistant, finalMessage, finalMessage\.qaSuggestion\)/);
  assert.match(js, /const bubble = messageNode\.querySelector\("\.bubble"\) \|\| messageNode/);
  assert.doesNotMatch(js, /result\.message\.qaFile \? "已写入 QA" : "已记录评分"/);
  assert.match(styles, /\.qa-confirm/);
  assert.match(styles, /\.qa-confirm-actions/);
  assert.match(styles, /\.qa-confirm-yes\s*\{[^}]*background: var\(--terracotta\);/s);
  assert.match(styles, /\.qa-confirm\s*\{[^}]*width: 100%;/s);
  assert.match(styles, /\.qa-confirm-actions button\s*\{[^}]*white-space: nowrap;/s);
  assert.match(styles, /\.message\.assistant \.message-body\s*\{[^}]*justify-self: stretch;/s);
});

test("rating hover previews stars cumulatively from the left", () => {
  const js = appJs();
  const styles = stylesCss();

  assert.match(js, /function setRatingPreview\(box, value\)/);
  assert.match(js, /classList\.toggle\("preview", idx < value\)/);
  assert.match(js, /btn\.addEventListener\("mouseenter"/);
  assert.match(js, /box\.addEventListener\("mouseleave"/);
  assert.match(styles, /\.rating-row button\.preview/);
});

test("main chat uses Claude Code thinking microcopy instead of Chinese loading text", () => {
  const js = appJs();
  const styles = stylesCss();

  assert.match(js, /const CLAUDE_THINKING_VERBS = Object\.freeze/);
  assert.match(js, /"Drizzling"/);
  assert.match(js, /"Discombobulating"/);
  assert.match(js, /"Flibbertigibbeting"/);
  assert.match(js, /"Razzle-dazzling"/);
  assert.match(js, /"Whatchamacalliting"/);
  assert.match(js, /function startThinkingMicrocopy/);
  assert.match(js, /function stopThinkingMicrocopy/);
  assert.match(js, /function formatThoughtDuration/);
  assert.match(js, /function setThoughtMeta/);
  assert.match(js, /Thought for /);
  assert.match(js, /dataset\.thinkingVerb/);
  assert.match(js, /class="thinking-line"/);
  assert.match(js, /class="thinking-word"/);
  assert.match(js, /setStatus\("Working…", "thinking"\)/);
  assert.doesNotMatch(js, /setInterval\(\(\) => setThinkingMicrocopy/);
  assert.doesNotMatch(js, /setStatus\("思考中"/);
  assert.doesNotMatch(js, /思考中/);
  assert.match(styles, /\.thought-meta/);
  assert.match(styles, /\.thinking-line/);
  assert.match(styles, /\.thinking-word\s*\{[^}]*color: var\(--accent\);/s);
  assert.match(styles, /\.bridge-thinking/);
});

test("web UI loads persistent per-user history and restores selected Q&A", () => {
  const html = indexHtml();
  const js = appJs();
  const styles = stylesCss();

  assert.match(html, /搜索历史问答/);
  assert.match(js, /historyThreads: \[\]/);
  assert.match(js, /currentThreadId: null/);
  assert.match(js, /function newThreadId/);
  assert.match(js, /function loadHistory/);
  assert.match(js, /\/api\/history/);
  assert.match(js, /state\.historyThreads = result\.threads \|\| groupClientHistory\(state\.messages\)/);
  assert.match(js, /function openHistoryThread/);
  assert.match(js, /function deleteHistoryThread/);
  assert.match(js, /class="history-open"/);
  assert.match(js, /class="history-delete"/);
  assert.match(js, />删除<\/button>/);
  assert.match(js, /openHistoryThread\(thread\)/);
  assert.match(js, /deleteHistoryThread\(thread, event\.currentTarget\)/);
  assert.match(js, /api\("\/api\/history\/" \+ encodeURIComponent\(thread\.id\)/);
  assert.match(js, /method: "DELETE"/);
  assert.match(js, /dataset\.confirming/);
  assert.match(js, /threadId: state\.currentThreadId/);
  assert.match(js, /addMessage\("user", item\.question, "user"\)/);
  assert.match(js, /addRating\(assistant, item\)/);
  assert.match(js, /renderQaSuggestion\(assistant, item, item\.qaSuggestion\)/);
  assert.match(styles, /\.history-open/);
  assert.match(styles, /\.history-delete/);
  assert.match(styles, /background:\s*rgba\(181,51,51,\.08\)/);
  assert.match(styles, /color:\s*var\(--crimson\)/);
  assert.match(styles, /\.history-delete\.is-confirming/);
});

test("theme uses terracotta for committed primary actions without dominating surfaces", () => {
  const styles = stylesCss();

  assert.match(styles, /--bg:\s*#f5f4ed/);
  assert.match(styles, /--surface:\s*#faf9f5/);
  assert.match(styles, /--fg:\s*#141413/);
  assert.match(styles, /--accent:\s*#c96442/);
  assert.match(styles, /--accent-2:\s*#d97757/);
  assert.match(styles, /--ring-color:\s*#d1cfc5/);
  assert.match(styles, /--terracotta:\s*#c96442/);
  assert.match(styles, /\.app-shell\s*\{[^}]*background: var\(--bg\);/s);
  assert.match(styles, /\.sidebar\s*\{[^}]*background: rgba\(250,249,245,\.9\);/s);
  assert.match(styles, /\.topbar\s*\{[^}]*background: rgba\(245,244,237,\.82\);/s);
  assert.match(styles, /\.composer\s*\{[^}]*width: min\(100%, var\(--composer-max\)\);/s);
  assert.match(styles, /--composer-max:\s*840px/);
  assert.match(styles, /@media \(min-width: 1440px\)[\s\S]*\.thread\s*\{[\s\S]*width: min\(100%, 850px\);[\s\S]*--composer-max:\s*840px/s);
  assert.match(styles, /\.model-badge\s*\{[^}]*rgba\(201,100,66,\.12\)/s);
  assert.match(styles, /\.new-chat\s*\{[^}]*background: var\(--near-black\);/s);
  assert.match(styles, /\.send-btn\s*\{[^}]*background: var\(--terracotta\);/s);
  assert.match(styles, /\.share-btn\s*\{[^}]*background: var\(--terracotta\);/s);
  assert.match(styles, /\.qa-confirm-yes\s*\{[^}]*background: var\(--terracotta\);/s);
  assert.match(styles, /\.triage-send-btn\s*\{[^}]*background: var\(--terracotta\);/s);
  assert.match(styles, /#triageReloadBtn,[\s\S]*#backupRunBtn,[\s\S]*#backupInstallScheduleBtn,[\s\S]*\.bridge-full-btn\.save-permissions\s*\{[\s\S]*background: var\(--terracotta\);/s);
  assert.match(styles, /\.backup-schedule-toggle input:checked \+ \.switch-ui\s*\{[^}]*background: var\(--terracotta\);/s);
  assert.match(styles, /\.brand-mark\s*\{[^}]*background: var\(--near-black\);/s);
  assert.match(styles, /\.welcome-mark\s*\{[^}]*background: var\(--near-black\);/s);
  assert.doesNotMatch(styles, /--claude-orange/);
  assert.doesNotMatch(styles, /linear-gradient\(135deg, var\(--claude-orange\)/);
  assert.doesNotMatch(styles, /#b85f3d/);
});

test("web UI declares every DOM id used by the app shell", () => {
  const html = indexHtml();
  const js = appJs();
  const ids = [...js.matchAll(/document\.getElementById\("([^"]+)"\)/g)].map((match) => match[1]);
  for (const id of new Set(ids)) {
    assert.match(html, new RegExp('id="' + id + '"'), "missing #" + id);
  }
});
