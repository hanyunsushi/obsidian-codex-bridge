import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { indexHtml } from "../src/web/index.js";
import { appJs } from "../src/web/app.js";
import { stylesCss } from "../src/web/styles.js";

test("generated browser app script is syntactically valid", () => {
  assert.doesNotThrow(() => new vm.Script(appJs()));
});

test("web shell uses versioned assets so browser refresh loads rebuilt app", () => {
  const html = indexHtml("cache-test-123");

  assert.match(html, /href="\/styles\.css\?v=cache-test-123"/);
  assert.match(html, /src="\/app\.js\?v=cache-test-123"/);
  assert.doesNotMatch(html, /href="\/styles\.css"/);
  assert.doesNotMatch(html, /src="\/app\.js"/);
});

test("browser chat surface uses Creepee product wording", () => {
  const html = indexHtml();
  const js = appJs();

  assert.match(html, /<title>Creepee<\/title>/);
  assert.match(html, /<meta name="apple-mobile-web-app-title" content="Creepee">/);
  assert.match(html, /<div class="brand-title">Creepee<\/div>/);
  assert.match(html, /<div class="top-title" id="topTitle">Creepee<\/div>/);
  assert.match(html, /选择范围后提问。Creepee会检索当前 Obsidian 片段后回答，并列出依据文件。/);
  assert.match(js, /els\.topTitle\.textContent = "Creepee"/);
  assert.match(js, /"开始和Creepee聊聊吧"/);
  assert.doesNotMatch(html + js, /Obsidian Codex Bridge/);
  assert.doesNotMatch(html + js, /Bridge 会检索/);
  assert.doesNotMatch(html + js, /codex-ai-agent 回答/);
  assert.doesNotMatch(html + js, /向 Obsidian Codex 提问/);
});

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

test("web UI accepts Sub2 iframe SSO tickets only from trusted Sub2 origins", () => {
  const js = appJs();

  assert.match(js, /function allowedSub2Origins\(\)/);
  assert.match(js, /new Set\(\)/);
  assert.match(js, /url\.hostname === "127\.0\.0\.1" \|\| url\.hostname === "localhost"/);
  assert.match(js, /origins\.add\(url\.protocol \+ "\/\/127\.0\.0\.1:" \+ url\.port\)/);
  assert.match(js, /origins\.add\(url\.protocol \+ "\/\/localhost:" \+ url\.port\)/);
  assert.match(js, /addOrigin\("http:\/\/127\.0\.0\.1:8080"\)/);
  assert.match(js, /addOrigin\("http:\/\/localhost:8080"\)/);
  assert.match(js, /function allowedSub2Origin\(\)/);
  assert.match(js, /state\.settings\?\.sub2\?\.frontendUrl \|\| "http:\/\/127\.0\.0\.1:8080"/);
  assert.match(js, /function postSub2ParentMessage\(type, payload = \{\}\)/);
  assert.match(js, /window\.parent\.postMessage\(\{ type, \.\.\.payload \}, origin\)/);
  assert.match(js, /function announceSub2BridgeReady\(\)/);
  assert.match(js, /postSub2ParentMessage\("obsidian-bridge:ready"\)/);
  assert.match(js, /function handleSub2SSOMessage\(event\)/);
  assert.match(js, /!allowedSub2Origins\(\)\.has\(event\.origin\)/);
  assert.match(js, /data\.type !== "sub2api:creepee-sso" \|\| !data\.ticket/);
  assert.match(js, /api\("\/api\/auth\/sub2-sso"/);
  assert.match(js, /body: JSON\.stringify\(\{ ticket: data\.ticket \}\)/);
  assert.match(js, /finishAuth\(result, \{ silent: true \}\)/);
  assert.match(js, /postSub2ParentMessage\("obsidian-bridge:sso-complete"\)/);
  assert.match(js, /function finishAuth\(result, options = \{\}\)/);
  assert.match(js, /if \(!options\.silent\) showToast\("登录成功", "success"\)/);
  assert.match(js, /window\.addEventListener\("message"/);
  assert.match(js, /await loadSettings\(\);\s+announceSub2BridgeReady\(\);/);
});

test("sidebar keeps one account entry and supports collapsed icon rail", () => {
  const html = indexHtml();
  const styles = stylesCss();
  const nav = html.match(/<nav class="sidebar-nav"[\s\S]*?<\/nav>/)?.[0] || "";

  assert.match(html, /id="sidebarFooter"[^>]*data-account-entry/);
  assert.match(html, /id="accountBtn"[^>]*aria-label="账号菜单"/);
  assert.doesNotMatch(html, /id="settingsBtn"/);
  assert.match(html, /id="collapseBtn"[^>]*aria-label="折叠侧边栏"[^>]*title="折叠侧边栏"/);
  assert.match(nav, /data-view="chat"[^>]*title="聊天"/);
  assert.match(nav, /data-view="triage"[^>]*title="Knowledge Triage"/);
  assert.match(nav, /class="nav-item admin-only"[^>]*data-view="system"[^>]*title="系统设置"[^>]*hidden/);
  assert.doesNotMatch(nav, /data-view="scope"/);
  assert.doesNotMatch(nav, /data-view="qa"/);
  assert.doesNotMatch(nav, /data-view="accounts"/);
  assert.doesNotMatch(nav, /data-view="backup"/);
  assert.doesNotMatch(html, /<span class="nav-text">用户<\/span>/);
  assert.match(styles, /app-shell\.sidebar-collapsed \.sidebar-footer/);
  assert.match(styles, /\[hidden\]\s*\{[^}]*display:\s*none !important;/s);
});

test("embedded sidecar chrome stays flat with no left-inner shadow seam", () => {
  const styles = stylesCss();
  const sidebarBlock = styles.match(/\.sidebar\s*\{[\s\S]*?\n    \}/)?.[0] || "";

  assert.match(sidebarBlock, /border-right:\s*0;/);
  assert.match(sidebarBlock, /background:\s*var\(--surface\);/);
  assert.match(sidebarBlock, /backdrop-filter:\s*none;/);
  assert.match(sidebarBlock, /box-shadow:\s*none;/);
  assert.doesNotMatch(sidebarBlock, /rgba\(250,249,245/);
  assert.doesNotMatch(sidebarBlock, /blur\(/);
  assert.doesNotMatch(styles, /box-shadow:\s*rgba\(20,20,19,\.18\)\s*12px\s*0\s*60px;/);
});

test("sidebar collapse control uses hamburger icon and is hidden inside mobile drawer", () => {
  const html = indexHtml();
  const styles = stylesCss();

  assert.match(html, /id="collapseBtn"[\s\S]*M4 7h16M4 12h16M4 17h16/);
  assert.doesNotMatch(html, /M9 6 3 12l6 6M4 12h17/);
  assert.match(styles, /@media \(max-width: 900px\)[\s\S]*\.sidebar \.collapse-btn\s*\{[\s\S]*display: none;/);
  assert.match(styles, /@media \(max-width: 900px\)[\s\S]*\.sidebar-top\s*\{[\s\S]*grid-template-columns: 42px minmax\(0, 1fr\);/);
});

test("knowledge scope controls are available from a composer popup and system settings", () => {
  const html = indexHtml();
  const js = appJs();
  const styles = stylesCss();
  const nav = html.match(/<nav class="sidebar-nav"[\s\S]*?<\/nav>/)?.[0] || "";
  const topbar = html.match(/<header class="topbar"[\s\S]*?<\/header>/)?.[0] || "";
  const composer = html.match(/<form class="composer"[\s\S]*?<\/form>/)?.[0] || "";
  const systemPanel = html.match(/id="systemPanel"[\s\S]*?<\/section>/)?.[0] || "";

  assert.doesNotMatch(html, /id="scopeCard"/);
  assert.match(html, /id="scopePanel"/);
  assert.doesNotMatch(nav, /data-view="scope"/);
  assert.doesNotMatch(topbar, /id="modelTrigger"/);
  assert.match(composer, /id="scopePopupBtn"[^>]*aria-haspopup="dialog"[^>]*aria-expanded="false"/);
  assert.match(html, /id="scopePopup"[^>]*role="dialog"[^>]*hidden/);
  assert.match(html, /id="scopePopupList"/);
  assert.match(html, /id="scopePopupHint"/);
  assert.match(systemPanel, /data-view="scope"[^>]*title="知识范围"/);
  assert.match(js, /scopePopupBtn: document\.getElementById\("scopePopupBtn"\)/);
  assert.match(js, /function toggleScopePopup/);
  assert.match(js, /function renderScopePopup/);
  assert.match(js, /scopePopupBtn\.setAttribute\("aria-expanded"/);
  assert.match(js, /handleScopeSelect\(scope\.id\)/);
  assert.match(js, /scopePanel: document\.getElementById\("scopePanel"\)/);
  assert.match(js, /setRoute\("scope"\)/);
  assert.match(js, /showToast\("已切换知识范围："/);
  assert.match(styles, /\.scope-popup/);
  assert.match(styles, /\.scope-popup-btn/);
  assert.match(styles, /\.scope-option/);
  assert.match(styles, /#scopePanel #reload\s*\{[^}]*margin-top: 16px;/s);
});

test("system child route pages provide return buttons back to system settings", () => {
  const html = indexHtml();
  const js = appJs();

  assert.doesNotMatch(html, /返回聊天/);
  assert.match(html, /class="route-back"[^>]*data-view="system"[^>]*id="scopeBackBtn"[\s\S]*返回系统设置/);
  assert.match(html, /class="route-back"[^>]*data-view="system"[^>]*id="qaBackBtn"[\s\S]*返回系统设置/);
  assert.match(html, /class="route-back"[^>]*data-view="system"[^>]*id="accountsBackBtn"[\s\S]*返回系统设置/);
  assert.match(html, /class="route-back"[^>]*data-view="system"[^>]*id="backupBackBtn"[\s\S]*返回系统设置/);
  assert.match(js, /document\.querySelectorAll\("\.route-back, \.settings-link"\)/);
});

test("system settings groups QA, account management, and backup routes", () => {
  const html = indexHtml();
  const js = appJs();
  const styles = stylesCss();

  assert.match(html, /data-view="system"[^>]*title="系统设置"/);
  assert.match(html, /id="systemPanel"/);
  assert.match(html, /<h1>系统设置<\/h1>/);
  assert.match(html, /class="settings-link"[^>]*data-view="scope"/);
  assert.match(html, /class="settings-link"[^>]*data-view="qa"/);
  assert.match(html, /class="settings-link admin-only"[^>]*data-view="accounts"[^>]*hidden/);
  assert.match(html, /class="settings-link admin-only"[^>]*data-view="backup"[^>]*hidden/);
  assert.match(js, /systemPanel: document\.getElementById\("systemPanel"\)/);
  assert.match(js, /view === "system"/);
  assert.match(js, /function navigateTo/);
  assert.match(styles, /\.settings-grid/);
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

test("knowledge triage route keeps only the queue while chat composer provides KT mode", () => {
  const html = indexHtml();
  const js = appJs();
  const styles = stylesCss();
  const composer = html.match(/<form class="composer"[\s\S]*?<\/form>/)?.[0] || "";

  assert.match(html, /data-view="triage"[^>]*title="Knowledge Triage"/);
  assert.match(html, /id="triagePanel"/);
  assert.match(html, /<h1>Knowledge Triage<\/h1>/);
  assert.doesNotMatch(html + js, /Codex Triage/);
  assert.match(html, /knowledge-triage/);
  assert.match(composer, /id="chatModeBtn"[^>]*aria-haspopup="dialog"[^>]*aria-expanded="false"/);
  assert.match(html, /id="modePopup"[^>]*role="dialog"[^>]*hidden/);
  assert.match(html, /id="modePopupList"/);
  assert.match(html, /data-mode-option="chat"/);
  assert.match(html, /data-mode-option="triage"/);
  assert.match(html, /<span id="chatModeLabel">常规<\/span>/);
  assert.match(html, /<strong>常规<\/strong><small>问答、评分、QA 写入按钮<\/small>/);
  assert.match(html, /<strong>Creepee<\/strong><small>Knowledge Triage 分诊<\/small>/);
  assert.doesNotMatch(html, /mode-option-icon/);
  assert.doesNotMatch(html, /id="triageAgentForm"/);
  assert.doesNotMatch(html, /id="triageAgentInput"/);
  assert.doesNotMatch(html, /id="triageAgentThread"/);
  assert.doesNotMatch(html, /id="triageMascotBtn"/);
  assert.doesNotMatch(html, /id="triageMascotCanvas"/);
  assert.doesNotMatch(html, /claude-crab/);
  assert.match(html, /id="triageStatusFilter"/);
  assert.match(html, /id="triageSearch"/);
  assert.match(html, /id="triageList"/);
  assert.match(html, /id="triageReloadBtn"/);
  assert.doesNotMatch(html, /id="triageContent"/);
  assert.doesNotMatch(html, /id="triageMaturity"/);
  assert.match(js, /triagePanel: document\.getElementById\("triagePanel"\)/);
  assert.match(js, /chatModeBtn: document\.getElementById\("chatModeBtn"\)/);
  assert.match(js, /modePopup: document\.getElementById\("modePopup"\)/);
  assert.match(js, /function toggleModePopup/);
  assert.match(js, /function setSelectedMode/);
  assert.match(js, /function lockConversationMode/);
  assert.match(js, /return mode === "triage" \? "Creepee" : "常规"/);
  assert.match(js, /askTriage\(text, \{ signal: controller\.signal, edit: stoppedEdit \}\)/);
  assert.match(js, /state\.selectedMode === "triage"/);
  assert.match(js, /thread\.mode === "triage"/);
  assert.match(js, /message\.mode === "triage"/);
  assert.match(js, /view === "triage"/);
  assert.match(js, /\/api\/triage\/records/);
  assert.match(js, /\/api\/triage\/agent/);
  assert.match(js, /\/api\/triage\/" \+ encodeURIComponent\(id\) \+ "\/confirm/);
  assert.match(js, /\/api\/triage\/" \+ encodeURIComponent\(id\) \+ "\/promote/);
  assert.match(js, /function startTriageInlineEdit/);
  assert.match(js, /function rejectTriage/);
  assert.match(js, /function withdrawTriage/);
  assert.match(js, /function deleteTriage/);
  assert.match(js, /triageStatusFilter: document\.getElementById\("triageStatusFilter"\)/);
  assert.match(js, /triageSearch: document\.getElementById\("triageSearch"\)/);
  assert.doesNotMatch(html + js, /Hermes/i);
  assert.match(styles, /\.triage-list/);
  assert.match(styles, /\.triage-filters/);
  assert.match(styles, /\.triage-edit/);
  assert.match(styles, /\.route-grid\.triage-grid\s*\{[^}]*grid-template-columns: minmax\(0, 1fr\);/s);
  assert.match(styles, /\.triage-item\s*\{[^}]*padding: 18px;/s);
  assert.match(styles, /\.triage-content\s*\{[^}]*font-size: 15px;/s);
  assert.match(styles, /\.mode-popup/);
  assert.match(styles, /\.chat-mode-btn/);
  assert.match(styles, /\.mode-option/);
  assert.match(styles, /\.mode-popup \.mode-option\s*\{[^}]*grid-template-columns: minmax\(0, 1fr\);/s);
  assert.doesNotMatch(styles, /\.mode-option-icon/);
  assert.match(styles, /\.triage-promote/);
  assert.doesNotMatch(styles, /\.triage-chat-shell/);
  assert.doesNotMatch(styles, /\.triage-agent-thread/);
  assert.doesNotMatch(styles, /\.triage-agent-composer/);
  assert.doesNotMatch(styles, /\.triage-send-btn/);
  assert.doesNotMatch(styles, /\.triage-mascot-canvas/);
  assert.doesNotMatch(styles, /\.claude-crab/);
});

test("knowledge triage queue edits records inline on the card instead of prompt dialogs", () => {
  const js = appJs();
  const styles = stylesCss();

  assert.match(js, /function startTriageInlineEdit/);
  assert.match(js, /function cancelTriageInlineEdit/);
  assert.match(js, /function saveTriageInlineEdit/);
  assert.match(js, /triage-edit-form/);
  assert.match(js, /triage-edit-content/);
  assert.match(js, /triage-edit-usage/);
  assert.match(js, /triage-edit-source/);
  assert.match(js, /triage-edit-tag/);
  assert.match(js, /triage-edit-maturity/);
  assert.match(js, /triage-edit-save/);
  assert.match(js, /triage-edit-cancel/);
  assert.match(js, /edit\.addEventListener\("click", \(\) => startTriageInlineEdit\(record\.id, item\)\)/);
  assert.doesNotMatch(js, /window\.prompt\("编辑内容"/);
  assert.doesNotMatch(js, /async function editTriage/);
  assert.match(styles, /\.triage-edit-form/);
  assert.match(styles, /\.triage-edit-content/);
  assert.match(styles, /\.triage-edit-grid/);
});

test("topbar omits model and share controls while composer keeps scope popup only", () => {
  const html = indexHtml();
  const js = appJs();
  const topbar = html.match(/<header class="topbar"[\s\S]*?<\/header>/)?.[0] || "";
  const composer = html.match(/<form class="composer"[\s\S]*?<\/form>/)?.[0] || "";

  assert.doesNotMatch(topbar, /id="modelTrigger"/);
  assert.doesNotMatch(topbar, /id="currentModel"/);
  assert.doesNotMatch(topbar, /id="shareBtn"/);
  assert.doesNotMatch(topbar, /复制链接/);
  assert.match(composer, /id="scopePopupBtn"/);
  assert.doesNotMatch(composer, /data-view="scope"/);
  assert.doesNotMatch(composer, /id="scopeFocusBtn"/);
  assert.doesNotMatch(composer, /id="stateBtn"/);
  assert.doesNotMatch(composer, /id="policyBtn"/);
  assert.doesNotMatch(html, /id="policyMenu"/);
  assert.doesNotMatch(js, /function togglePolicyMenu/);
  assert.doesNotMatch(js, /scopeFocusBtn|stateBtn|policyBtn|shareBtn/);
});

test("assistant and welcome avatars use the desktop bridge logo asset", () => {
  const html = indexHtml();
  const js = appJs();
  const styles = stylesCss();

  assert.match(html, /<meta name="apple-mobile-web-app-capable" content="yes">/);
  assert.match(html, /<meta name="apple-mobile-web-app-title" content="Creepee">/);
  assert.match(html, /<link rel="apple-touch-icon" href="\/assets\/bridge-logo\.png">/);
  assert.match(html, /<link rel="icon" href="\/assets\/bridge-logo\.png" type="image\/png">/);
  assert.match(html, /<div class="brand-mark"><img class="brand-logo" src="\/assets\/bridge-logo\.png" alt=""><\/div>/);
  assert.match(html, /<div class="welcome-mark"><img class="welcome-logo" src="\/assets\/bridge-logo\.png" alt=""><\/div>/);
  assert.match(js, /<div class="message-avatar"><img class="message-logo" src="\/assets\/bridge-logo\.png" alt=""><\/div>/);
  assert.doesNotMatch(js, /<div class="message-avatar">OC<\/div>/);
  assert.match(styles, /\.message-logo/);
  const blockFor = (className) => {
    const matches = [...styles.matchAll(new RegExp("\\." + className + "\\s*\\{[\\s\\S]*?\\n    \\}", "g"))];
    return matches.find((match) => match[0].includes("background: transparent;"))?.[0] || "";
  };
  const brandMark = blockFor("brand-mark");
  const welcomeMark = blockFor("welcome-mark");
  const messageAvatar = blockFor("message-avatar");

  for (const logoFrame of [brandMark, welcomeMark, messageAvatar]) {
    assert.match(logoFrame, /background:\s*transparent;/);
    assert.match(logoFrame, /box-shadow:\s*none;/);
    assert.match(logoFrame, /padding:\s*0;/);
    assert.doesNotMatch(logoFrame, /background:\s*var\(--near-black\)/);
  }
  assert.match(styles, /\.brand-logo,[\s\S]*\.welcome-logo,[\s\S]*\.message-logo\s*\{[\s\S]*width: 100%;[\s\S]*height: 100%;[\s\S]*object-fit: cover;/);
});

test("global user avatars use terracotta background and the first username character", () => {
  const html = indexHtml();
  const js = appJs();
  const styles = stylesCss();

  assert.match(html, /class="avatar avatar-btn account-avatar" id="accountBtn"/);
  assert.match(html, /class="avatar account-avatar" id="accountAvatar"/);
  assert.match(js, /function userAvatarInitial/);
  assert.match(js, /const avatarText = name === "未登录" \? "你" : userAvatarInitial\(name\)/);
  assert.match(js, /trim\(\)\.slice\(0, 1\)\.toUpperCase\(\)/);
  assert.match(js, /function currentUserAvatarText/);
  assert.match(js, /<div class="message-avatar">' \+ currentUserAvatarText\(\) \+ '<\/div>/);
  assert.doesNotMatch(js, /<div class="message-avatar">你<\/div>/);
  assert.match(styles, /\.account-avatar\s*\{[^}]*background: var\(--terracotta\);[^}]*color: var\(--ivory\);/s);
  assert.match(styles, /\.message\.user \.message-avatar\s*\{[^}]*background: var\(--terracotta\);[^}]*color: var\(--ivory\);/s);
});

test("KT mode shares normal chat request lifecycle and hides rating or QA write actions", () => {
  const html = indexHtml();
  const js = appJs();
  const styles = stylesCss();

  assert.doesNotMatch(html, /id="triageMascotBtn"/);
  assert.doesNotMatch(html, /id="triageMascotCanvas"/);
  assert.match(js, /function assistantAvatarHtml\(options = \{\}\)/);
  assert.match(js, /return '<div class="message-avatar"><img class="message-logo" src="\/assets\/bridge-logo\.png" alt=""><\/div>';/);
  assert.doesNotMatch(js, /function creepeeAvatarHtml/);
  assert.doesNotMatch(js, /class="creepee-avatar-canvas"/);
  assert.doesNotMatch(js, /function createCreepeeAvatarController/);
  assert.doesNotMatch(js, /function initializeCreepeeAvatars/);
  assert.doesNotMatch(js, /function setCreepeeAvatarAction/);
  assert.doesNotMatch(js, /CREEPEE_CHARGE_FRAME_STEP/);
  assert.doesNotMatch(js, /setCreepeeAvatarAction/);
  assert.match(js, /createTypingMessage\(\{ mode: "triage" \}\)/);
  assert.match(js, /addMessage\("assistant", item\.answer \|\| "", "assistant", \{ mode: item\.mode \}\)/);
  assert.doesNotMatch(styles, /\.creepee-avatar/);
  assert.doesNotMatch(styles, /\.creepee-message-avatar/);
  assert.match(js, /async function askTriage\(question, options = \{\}\)/);
  assert.match(js, /fetch\("\/api\/triage\/agent\/stream"/);
  assert.match(js, /body: JSON\.stringify\(\{ scopeId: els\.scope\.value, message: question, threadId: state\.currentThreadId \}\)/);
  assert.match(js, /event === "triage_step"/);
  assert.match(js, /updateKtThinkingSteps\(assistant, data\)/);
  assert.match(js, /event === "triage_draft"/);
  assert.match(js, /setAssistantFailure\(assistant, error\.message \|\| "请求失败"\)/);
  assert.match(js, /attachAssistantActions\(assistant, finalMessage, \{ skipKnowledgeTools: true \}\)/);
  assert.match(js, /if \(options\.skipKnowledgeTools === true \|\| message\.mode === "triage"\) return/);
  assert.doesNotMatch(js, /addTriageAgentMessage/);
  assert.doesNotMatch(js, /pendingTriageAbortController/);
});

test("KT chat renders actual draft process and asks which wording to record", () => {
  const js = appJs();
  const styles = stylesCss();

  assert.match(js, /function renderKtDraftPanel\(messageNode, result, originalQuestion\)/);
  assert.match(js, /function ktDraftProcessItems\(draft\)/);
  assert.match(js, /draft\.process\?\.intent/);
  assert.match(js, /draft\.process\?\.scopeCheck/);
  assert.match(js, /draft\.process\?\.evidenceCheck/);
  assert.match(js, /draft\.process\?\.duplicateCheck/);
  assert.match(js, /draft\.process\?\.riskCheck/);
  assert.match(js, /draft\.process\?\.writePath/);
  assert.match(js, /记录优化后表述/);
  assert.match(js, /记录原表述/);
  assert.match(js, /输入意见/);
  assert.match(js, /function updateKtThinkingSteps\(node, step\)/);
  assert.match(js, /step\.label/);
  assert.match(js, /step\.detail/);
  assert.match(js, /function collapseKtDraftPanelAfterWrite\(panel, status\)/);
  assert.match(js, /panel\.innerHTML = '<div class="kt-write-success"/);
  assert.match(js, /const content = choice === "original" \? draft\.originalContent : \(draft\.optimizedContent \|\| draft\.content\)/);
  assert.match(js, /api\("\/api\/triage\/propose"[\s\S]*content,[\s\S]*triageChoice: choice/);
  assert.match(js, /collapseKtDraftPanelAfterWrite\(panel, status\)/);
  assert.match(js, /sourceMessageId: result\.message\?\.id/);
  assert.match(js, /feedbackText/);
  assert.match(js, /runTriageAgentRequest\(feedbackText, \{ signal: null, assistant: messageNode \}\)/);
  assert.match(js, /renderKtDraftPanel\(assistant, result, question\)/);
  assert.match(js, /renderKtDraftPanel\(assistant, \{ draft: item\.triageDraft, message: item \}, item\.question \|\| ""\)/);
  assert.doesNotMatch(js, /解析输入意图/);
  assert.doesNotMatch(js, /读取当前知识范围/);
  assert.doesNotMatch(js, /预检重复与冲突/);
  assert.doesNotMatch(js, /判断入库路径/);
  assert.doesNotMatch(js, /生成分诊建议/);
  assert.match(styles, /\.kt-draft-panel/);
  assert.match(styles, /\.kt-draft-process/);
  assert.match(styles, /\.kt-draft-choice-actions/);
  assert.match(styles, /\.kt-feedback-form/);
});

test("new chat appears in history only after the first message is sent", () => {
  const js = appJs();
  const styles = stylesCss();
  const clearThreadBody = js.match(/function clearThread\(\) \{[\s\S]*?\n\}/)?.[0] || "";

  assert.match(js, /function upsertLocalHistoryThread/);
  assert.match(js, /function removeLocalHistoryThread/);
  assert.match(js, /id: state\.currentThreadId/);
  assert.match(js, /isLocalDraft: true/);
  assert.match(js, /title: "新对话"/);
  assert.match(js, /messageCount: 0/);
  assert.doesNotMatch(clearThreadBody, /upsertLocalHistoryThread/);
  assert.doesNotMatch(clearThreadBody, /renderHistory\(\)/);
  assert.match(js, /createUserMessageForRequest\(question, edit, "chat"\)/);
  assert.match(js, /createUserMessageForRequest\(question, edit, "triage"\)/);
  assert.match(js, /if \(!edit\) upsertLocalHistoryThread\(\{ title: question \}\);/);
  assert.match(js, /if \(!edit\) upsertLocalHistoryThread\(\{ title: question, mode: "triage" \}\);/);
  assert.match(js, /removeLocalHistoryThread\(finalMessage\.threadId \|\| state\.currentThreadId\)/);
  assert.match(js, /removeLocalHistoryThread\(thread\.id\)/);
  assert.match(js, /thread\.isLocalDraft/);
  assert.match(styles, /\.history-row\.is-local-draft/);
});

test("assistant source footer only displays files actually cited by the answer", () => {
  const js = appJs();

  assert.match(js, /function extractCitedSources\(text, sources = \[\]\)/);
  assert.match(js, /function renderSources\(messageNode, sources, answerText = ""\)/);
  assert.match(js, /const cited = extractCitedSources\(answerText, sources\)/);
  assert.match(js, /if \(!cited\.length\)/);
  assert.match(js, /src\.textContent = "来源：" \+ cited\.join\("；"\)/);
  assert.match(js, /renderSources\(assistant, data\.sources \|\| \[\], assistant\.querySelector\("\\.bridge-text"\)\?\.textContent \|\| ""\)/);
  assert.match(js, /renderSources\(assistant, finalMessage\.sources \|\| \[\], finalMessage\.answer \|\| ""\)/);
  assert.match(js, /renderSources\(assistant, item\.sources \|\| \[\], item\.answer \|\| ""\)/);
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
  const html = indexHtml();
  const js = appJs();
  const styles = stylesCss();

  assert.match(html, /QA 确认后会作为 Knowledge Triage 来源进入当前范围的确认队列/);
  assert.doesNotMatch(html, /高评分后确认沉淀/);
  assert.doesNotMatch(html, /写入所选范围的 00-qa 目录/);
  assert.match(js, /function renderQaSuggestion/);
  assert.match(js, /function qaPanelRecords/);
  assert.match(js, /record\.sourceType === "qa"/);
  assert.match(js, /record\.qaMeta\?\.question/);
  assert.match(js, /已写入 inbox/);
  assert.match(js, /检测到知识库空白，是否将本 Q&A 写入知识库/);
  assert.match(js, /\/api\/qa\/confirm/);
  assert.match(js, /\/api\/qa\/dismiss/);
  assert.match(js, /message\?\.qaDismissed === true/);
  assert.match(js, /suggestion\?\.dismissed === true/);
  assert.match(js, /state\.messages = state\.messages\.map/);
  assert.match(js, /qaSuggestion/);
  assert.match(js, /attachAssistantActions\(assistant, finalMessage\)/);
  assert.match(js, /const bubble = messageNode\.querySelector\("\.bubble"\) \|\| messageNode/);
  assert.doesNotMatch(js, /高评分后确认沉淀/);
  assert.doesNotMatch(js, /result\.message\.qaFile \? "已写入 QA" : "已记录评分"/);
  assert.match(styles, /\.qa-confirm/);
  assert.match(styles, /\.qa-confirm-actions/);
  assert.match(styles, /\.qa-confirm-yes,[\s\S]*\.kt-feedback-submit\s*\{[\s\S]*--button-bg: var\(--near-black\);/s);
  assert.match(styles, /\.qa-confirm\s*\{[^}]*width: 100%;/s);
  assert.match(styles, /\.qa-confirm-actions button\s*\{[^}]*white-space: nowrap;/s);
  assert.match(styles, /\.message\.assistant \.message-body\s*\{[^}]*justify-self: stretch;/s);
});

test("chat buttons follow the latest Claude Anthropic button tiers", () => {
  const styles = stylesCss();

  assert.match(styles, /\.new-chat,[\s\S]*\.bridge-link-btn\s*\{[\s\S]*box-shadow: 0 0 0 var\(--button-spacer\) var\(--button-bg\), 0 0 0 var\(--button-border-width\) var\(--button-border\);/s);
  assert.match(styles, /\.new-chat,[\s\S]*\.qa-confirm-yes,[\s\S]*\.kt-feedback-submit\s*\{[\s\S]*--button-bg: var\(--near-black\);[\s\S]*--button-bg-hover: var\(--dark\);/s);
  assert.match(styles, /\.inline-action,[\s\S]*\.bridge-full-btn\.secondary,[\s\S]*\.route-back\s*\{[\s\S]*--button-bg: transparent;[\s\S]*--button-bg-hover: var\(--near-black\);[\s\S]*--button-fg-hover: var\(--ivory\);/s);
  assert.match(styles, /\.tool-btn,[\s\S]*\.rating-row button,[\s\S]*\.bridge-link-btn\s*\{[\s\S]*--button-bg: var\(--ivory\);[\s\S]*--button-border-hover: var\(--border-soft\);/s);
  assert.match(styles, /\.tool-btn:hover,[\s\S]*\.bridge-full-btn:hover,[\s\S]*\.bridge-link-btn:focus-visible\s*\{[\s\S]*box-shadow: 0 0 0 var\(--button-spacer-hover\) var\(--button-bg\), 0 0 0 var\(--button-border-width-hover\) var\(--button-border-hover\);/s);
  assert.doesNotMatch(styles, /\.bridge-full-btn\.secondary:hover\s*\{[\s\S]*background: var\(--near-black\);/s);
});

test("home prompt cards and chat mode popup use linked highlight hover spacing", () => {
  const styles = stylesCss();

  assert.match(styles, /\.prompt-grid:has\(\.prompt-card:hover, \.prompt-card:focus-visible\) \.prompt-card:not\(:hover\):not\(:focus-visible\)\s*\{[^}]*background: var\(--sand\);/s);
  assert.match(styles, /\.prompt-card:hover,\s*\n\s*\.prompt-card:focus-visible\s*\{[^}]*border-color: var\(--border-hover\);[\s\S]*box-shadow: 0 8px 28px rgba\(0,0,0,\.08\);/s);
  assert.match(styles, /\.scope-popup,[\s\S]*\.mode-popup\s*\{[^}]*padding: 12px;/s);
  assert.match(styles, /\.scope-popup-list,\s*\n\s*\.mode-popup-list\s*\{[^}]*gap: 6px;/s);
  assert.match(styles, /\.mode-popup-list:has\(\.mode-option:hover, \.mode-option:focus-visible\) \.mode-option:not\(:hover\):not\(:focus-visible\):not\(\.active\)\s*\{[^}]*color: var\(--olive\);/s);
});

test("QA confirmation and rating are opened from assistant message tool buttons", () => {
  const js = appJs();
  const styles = stylesCss();

  assert.match(js, /function ratingIconSvg/);
  assert.match(js, /function qaIconSvg/);
  assert.match(js, /function attachAssistantActions/);
  assert.match(js, /button\.className = "tool-btn " \+ className/);
  assert.match(js, /button\.setAttribute\("aria-label", label\)/);
  assert.match(js, /button\.addEventListener\("click", onClick\)/);
  assert.match(js, /addToolButton\(tools, "rating-toggle-btn", "评分", ratingIconSvg\(\), \(\) => toggleRatingPanel/);
  assert.match(js, /addToolButton\(tools, "qa-toggle-btn", "写入 QA", qaIconSvg\(\), \(\) => toggleQaPanel/);
  assert.match(js, /addRating\(messageNode, message, \{ hidden: true \}\)/);
  assert.match(js, /renderQaSuggestion\(messageNode, message, message\.qaSuggestion, \{ hidden: true \}\)/);
  assert.match(js, /button\.textContent = "强制写入"/);
  assert.match(js, /body: JSON\.stringify\(\{ messageId: message\.id, force: button\.dataset\.forceWrite === "true" \}\)/);
  assert.match(js, /qa-confirm-no/);
  assert.doesNotMatch(js, /addRating\(assistant, finalMessage\);\s*renderQaSuggestion\(assistant, finalMessage/);
  assert.doesNotMatch(js, /addRating\(assistant, item\);\s*renderQaSuggestion\(assistant, item/);
  assert.match(styles, /\.rating-row\[hidden\]/);
  assert.match(styles, /\.qa-confirm\[hidden\]/);
  assert.match(styles, /\.rating-toggle-btn/);
  assert.match(styles, /\.qa-toggle-btn/);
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

test("main and triage thinking indicators use official Claude Desktop clay logo animation variants", () => {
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
  assert.match(js, /const CCD_LOGO_THINKING_STATES = Object\.freeze\(\[/);
  for (const key of ["thinking", "waiting", "tickle", "orbiting", "writing", "shimmer", "entrance", "exit"]) {
    assert.match(js, new RegExp('"' + key + '"'));
  }
  assert.match(js, /function loadCcdLogoThinkingAnimations/);
  assert.match(js, /function pickCcdLogoThinkingState/);
  assert.match(js, /let lastCcdLogoThinkingState = ""/);
  assert.match(js, /let ccdLogoThinkingQueue = \[\]/);
  assert.match(js, /function shuffleCcdLogoThinkingStates/);
  assert.match(js, /function refillCcdLogoThinkingQueue/);
  assert.match(js, /pool\[0\] === lastCcdLogoThinkingState/);
  assert.match(js, /ccdLogoThinkingQueue = pool/);
  assert.match(js, /const next = ccdLogoThinkingQueue\.shift\(\) \|\| "thinking"/);
  assert.doesNotMatch(js, /Math\.floor\(Math\.random\(\) \* CCD_LOGO_THINKING_STATES\.length\)/);
  assert.match(js, /import\("\/assets\/ccd-logo-thinking\.js"\)/);
  assert.match(js, /animations\?\.\[state\]/);
  assert.match(js, /function createCcdThinkingObject/);
  assert.match(js, /document\.createElement\("div"\)/);
  assert.match(js, /ccd-logo-thinking-object/);
  assert.match(js, /node\.dataset\.thinkingState = state/);
  assert.match(js, /ccd-thinking-frames/);
  assert.match(js, /--ccd-thinking-duration/);
  assert.match(js, /const CCD_THINKING_SPEED_MULTIPLIER = 2/);
  assert.match(js, /frameCount \* speed \* CCD_THINKING_SPEED_MULTIPLIER/);
  assert.doesNotMatch(js, /const CCD_LOGO_THINKING_STATE = "thinking"/);
  assert.doesNotMatch(js, /\/assets\/ccd-thinking\//);
  assert.doesNotMatch(js, /\.gif/);
  assert.match(js, /class="thinking-line"/);
  assert.match(js, /class="thinking-object-slot"/);
  assert.match(js, /appendChild\(createCcdThinkingObject\(\)\)/);
  assert.doesNotMatch(js, /createCcdThinkingObject\("triage-thinking-object"\)/);
  assert.match(js, /class="kt-thinking-steps"/);
  assert.match(js, /<div class="kt-thinking-steps" aria-label="Creepee 分诊分析"><div class="kt-thinking-title">Creepee 正在分析本条内容<\/div><p>等待实际检查摘要...<\/p><\/div>/);
  assert.doesNotMatch(js, /<ol class="kt-thinking-steps"/);
  assert.match(js, /class="kt-thinking-title"/);
  assert.match(js, /function completeKtThinkingSteps/);
  assert.match(js, /node\.dataset\.mode === "triage"/);
  assert.match(js, /completeKtThinkingSteps\(node\)/);
  assert.doesNotMatch(js, /解析输入意图/);
  assert.doesNotMatch(js, /读取当前知识范围/);
  assert.doesNotMatch(js, /预检重复与冲突/);
  assert.doesNotMatch(js, /判断入库路径/);
  assert.doesNotMatch(js, /生成分诊建议/);
  assert.match(js, /class="thinking-word"/);
  assert.match(js, /setStatus\("Working…", "thinking"\)/);
  assert.doesNotMatch(js, /setInterval\(\(\) => setThinkingMicrocopy/);
  assert.doesNotMatch(js, /setStatus\("思考中"/);
  assert.doesNotMatch(js, /思考中/);
  assert.match(styles, /\.thought-meta/);
  assert.match(styles, /\.thinking-line/);
  assert.match(styles, /\.thinking-object-slot/);
  assert.match(styles, /\.thinking-object-slot\s*\{[^}]*width: 26px;[^}]*height: 26px;/s);
  assert.match(styles, /\.ccd-thinking-object/);
  assert.match(styles, /\.ccd-thinking-object\s*\{[^}]*width: 24px;[^}]*height: 24px;/s);
  assert.match(styles, /\.ccd-logo-thinking-object/);
  assert.match(styles, /\.ccd-thinking-frames/);
  assert.match(styles, /@keyframes ccd-logo-thinking/);
  assert.match(styles, /steps\(var\(--ccd-thinking-frames\), jump-none\)/);
  assert.match(styles, /fill: currentColor/);
  assert.match(styles, /\.ccd-thinking-object\s*\{[^}]*color: var\(--accent-2\);/s);
  assert.doesNotMatch(styles, /\.thinking-object-slot\s*\{[^}]*width: 3[2-9]px;/s);
  assert.doesNotMatch(styles, /\.ccd-thinking-object\s*\{[^}]*width: 5[0-9]px;/s);
  assert.match(styles, /\.thinking-word\s*\{[^}]*color: var\(--accent\);/s);
  assert.match(styles, /\.kt-thinking-steps/);
  assert.match(styles, /\.kt-thinking-title/);
  assert.match(styles, /\.kt-thinking-steps li/);
  assert.match(styles, /\.bridge-thinking/);
});

test("chat send becomes a stop button in both chat and KT modes and stopped user messages can be edited", () => {
  const js = appJs();
  const styles = stylesCss();

  assert.match(js, /let pendingChatAbortController = null/);
  assert.doesNotMatch(js, /let pendingTriageAbortController = null/);
  assert.match(js, /function isAbortError/);
  assert.match(js, /function abortPendingChat/);
  assert.match(js, /function setSendButtonMode/);
  assert.match(js, /function stopIconSvg/);
  assert.match(js, /new AbortController\(\)/);
  assert.match(js, /pendingChatAbortController = controller/);
  assert.match(js, /signal: options\.signal/);
  assert.match(js, /fetch\("\/api\/ask\/stream"[\s\S]*signal: signal/);
  assert.match(js, /fetch\("\/api\/triage\/agent\/stream"[\s\S]*signal: signal/);
  assert.match(js, /if \(pendingChatAbortController\) \{\s*abortPendingChat\(\);\s*return;/);
  assert.match(js, /function markStoppedUserMessageEditable/);
  assert.match(js, /function findStoppedAssistantForUser/);
  assert.match(js, /function handleStoppedEditClick/);
  assert.match(js, /className = "tool-btn message-edit-btn"/);
  assert.match(js, /aria-label", "编辑并重新发送"/);
  assert.match(js, /fillStoppedMessageForEdit/);
  assert.match(js, /button\.dataset\.editText = text/);
  assert.match(js, /button\.dataset\.editMode = mode/);
  assert.match(js, /els\.thread\.addEventListener\("click", handleStoppedEditClick\)/);
  assert.match(js, /pendingStoppedEdit: null/);
  assert.match(js, /function createUserMessageForRequest/);
  assert.match(js, /function reuseStoppedUserMessage/);
  assert.match(js, /removeStoppedAssistant\(edit\.assistantNode\)/);
  assert.match(js, /return reuseStoppedUserMessage\(edit\.node, question\)/);
  assert.doesNotMatch(js, /const userMessage = addMessage\("user", question, "user"\)/);
  assert.match(js, /state\.pendingStoppedEdit = \{ node, assistantNode, mode \}/);
  assert.match(js, /function consumePendingStoppedEdit\(mode\)/);
  assert.match(js, /const edit = state\.pendingStoppedEdit/);
  assert.match(js, /state\.pendingStoppedEdit = null/);
  assert.match(js, /askTriage\(text, \{ signal: controller\.signal, edit: stoppedEdit \}\)/);
  assert.match(js, /ask\(text, \{ signal: controller\.signal, edit: stoppedEdit \}\)/);
  assert.match(js, /markStoppedUserMessageEditable\(userMessage, question, "chat", assistant\)/);
  assert.match(js, /markStoppedUserMessageEditable\(userMessage, question, "triage", assistant\)/);
  assert.match(js, /els\.promptInput\.value = text/);
  assert.match(js, /setAssistantText\(assistant, "已停止。"\)/);
  assert.match(js, /setAttribute\("aria-label", isStopping \? "停止生成" : "发送"\)/);
  assert.match(styles, /\.send-btn\.is-stop/);
  assert.match(styles, /\.message-edit-btn/);
});

test("request failures replace the original assistant bubble instead of adding another error bubble", () => {
  const js = appJs();

  assert.match(js, /function setAssistantFailure\(node, text\)/);
  assert.match(js, /node\.classList\.remove\("assistant", "thinking"\)/);
  assert.match(js, /node\.classList\.add\("error"\)/);
  assert.match(js, /setAssistantFailure\(assistant, error\.message \|\| "请求失败"\)/);
  assert.match(js, /catch \(error\) \{\s*if \(isAbortError\(error\) \|\| signal\?\.aborted\)/);
  assert.doesNotMatch(js, /catch \(error\) \{\s*if \(!isAbortError\(error\)\) showInlineError\(error\.message\);\s*\}/);
  assert.doesNotMatch(js, /addTriageAgentMessage\("agent", error\.message, "请求失败"\)/);
});

test("message copy controls are icon-only and align by message side", () => {
  const js = appJs();
  const styles = stylesCss();

  assert.match(js, /function copyIconSvg/);
  assert.match(js, /aria-label="复制消息"/);
  assert.match(js, /title="复制消息"/);
  assert.match(js, /copyIconSvg\(\)/);
  assert.doesNotMatch(js, />复制<\/button>/);
  assert.doesNotMatch(js, /button\.textContent = "已复制"/);
  assert.match(js, /button\.setAttribute\("aria-label", "已复制"\)/);
  assert.match(js, /button\.classList\.add\("is-copied"\)/);
  assert.match(styles, /\.message\.user \.message-tools\s*\{[^}]*justify-content: flex-end;/s);
  assert.match(styles, /\.message\.assistant \.message-tools,\s*\n\s*\.message\.error \.message-tools\s*\{[^}]*justify-content: flex-start;/s);
  assert.match(styles, /\.tool-btn svg/);
});

test("mobile chat keeps user avatar on the right side of user messages", () => {
  const styles = stylesCss();
  const mobile = styles.match(/@media \(max-width: 744px\)[\s\S]*?\n    \}/)?.[0] || "";

  assert.match(mobile, /\.message\s*\{[\s\S]*grid-template-columns: 32px minmax\(0, 1fr\);/);
  assert.match(mobile, /\.message\.user\s*\{[\s\S]*grid-template-columns: minmax\(0, 1fr\) 32px;/);
  assert.match(mobile, /\.message\.user \.message-avatar\s*\{[\s\S]*grid-column: 2;/);
  assert.match(mobile, /\.message\.user \.message-body\s*\{[\s\S]*grid-column: 1;/);
  assert.doesNotMatch(mobile, /\.message,\s*\n\s*\.message\.user\s*\{[\s\S]*grid-template-columns: 32px minmax\(0, 1fr\);/);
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
  assert.match(js, /function toggleHistoryPin/);
  assert.match(js, /class="history-pin"/);
  assert.match(js, /class="history-open"/);
  assert.match(js, /class="history-delete"/);
  assert.match(js, /toggleHistoryPin\(thread, event\.currentTarget\)/);
  assert.match(js, />删除<\/button>/);
  assert.match(js, /openHistoryThread\(thread\)/);
  assert.match(js, /deleteHistoryThread\(thread, event\.currentTarget\)/);
  assert.match(js, /api\("\/api\/history\/" \+ encodeURIComponent\(thread\.id\) \+ "\/pin"/);
  assert.match(js, /body: JSON\.stringify\(\{ pinned: !thread\.pinned \}\)/);
  assert.match(js, /api\("\/api\/history\/" \+ encodeURIComponent\(thread\.id\)/);
  assert.match(js, /method: "DELETE"/);
  assert.match(js, /dataset\.confirming/);
  assert.match(js, /clearThread\(\);\s*\n\s*renderHistory\(\);/);
  assert.match(js, /threadId: state\.currentThreadId/);
  assert.match(js, /addMessage\("user", item\.question, "user"\)/);
  assert.match(js, /attachAssistantActions\(assistant, item, \{ skipKnowledgeTools: item\.mode === "triage" \}\)/);
  assert.match(styles, /\.history-open/);
  assert.match(styles, /\.history-pin/);
  assert.match(styles, /\.history-delete/);
  const defaultDelete = styles.match(/\.history-delete\s*\{[\s\S]*?\n    \}/)?.[0] || "";
  const hoverDelete = styles.match(/\.history-delete:hover\s*\{[\s\S]*?\n    \}/)?.[0] || "";
  const rowHoverDelete = styles.match(/\.history-row:hover \.history-delete\s*\{[\s\S]*?\n    \}/)?.[0] || "";
  assert.match(defaultDelete, /opacity:\s*0/);
  assert.match(defaultDelete, /pointer-events:\s*none/);
  assert.doesNotMatch(defaultDelete, /var\(--crimson\)/);
  assert.match(rowHoverDelete, /opacity:\s*1/);
  assert.match(rowHoverDelete, /pointer-events:\s*auto/);
  assert.match(hoverDelete, /color:\s*var\(--crimson\)/);
  assert.match(styles, /\.history-delete\.is-confirming/);
});

test("theme follows latest Claude Anthropic design-system tokens and component roles", () => {
  const html = indexHtml();
  const styles = stylesCss();

  assert.match(styles, /font-family: "Anthropic Sans"/);
  assert.match(styles, /\/assets\/fonts\/69971a00a3295036497e1a28_AnthropicSans-Roman-Web\.woff2/);
  assert.match(styles, /font-family: "Anthropic Serif"/);
  assert.match(styles, /font-family: "Anthropic Mono"/);
  assert.match(styles, /--bg:\s*#faf9f5/);
  assert.match(styles, /--surface:\s*#f0eee6/);
  assert.match(styles, /--fg:\s*#141413/);
  assert.match(styles, /--dark:\s*#3d3d3a/);
  assert.match(styles, /--sand:\s*#e8e6dc/);
  assert.match(styles, /--accent:\s*#d97757/);
  assert.match(styles, /--accent-2:\s*#c6613f/);
  assert.match(styles, /--ring-color:\s*#d1cfc5/);
  assert.match(styles, /--terracotta:\s*#d97757/);
  assert.match(styles, /--focus:\s*#2c84db/);
  assert.match(styles, /button:focus-visible,[\s\S]*outline: 2px solid var\(--focus\);/);
  assert.match(styles, /\.bridge-field input:focus,[\s\S]*border-color: var\(--focus\);[\s\S]*box-shadow: 0 0 0 3px rgba\(44,132,219,\.16\);/);
  assert.match(styles, /\.app-shell\s*\{[^}]*background: var\(--bg\);/s);
  assert.match(styles, /\.sidebar\s*\{[^}]*background: var\(--surface\);/s);
  assert.match(styles, /\.topbar\s*\{[^}]*background: rgba\(250,249,245,\.88\);/s);
  assert.match(styles, /\.composer\s*\{[^}]*width: min\(100%, var\(--composer-max\)\);/s);
  assert.match(styles, /--composer-max:\s*840px/);
  assert.match(styles, /@media \(min-width: 1440px\)[\s\S]*\.thread\s*\{[\s\S]*width: min\(100%, 850px\);[\s\S]*--composer-max:\s*840px/s);
  assert.match(styles, /\.new-chat,[\s\S]*\.kt-feedback-submit\s*\{[\s\S]*--button-bg: var\(--near-black\);/s);
  assert.match(styles, /\.send-btn\s*\{[^}]*background: var\(--terracotta\);/s);
  assert.match(styles, /\.qa-confirm-yes,[\s\S]*\.kt-feedback-submit\s*\{[\s\S]*--button-bg: var\(--near-black\);/s);
  assert.doesNotMatch(styles, /\.triage-send-btn/);
  assert.doesNotMatch(styles, /#triageReloadBtn,[\s\S]*#backupRunBtn,[\s\S]*#backupInstallScheduleBtn,[\s\S]*\.bridge-full-btn\.save-permissions\s*\{/s);
  assert.match(styles, /#backupRunBtn,[\s\S]*#backupInstallScheduleBtn,[\s\S]*\.bridge-full-btn\.save-permissions\s*\{[\s\S]*--button-bg: var\(--near-black\);/s);
  assert.match(styles, /\.backup-schedule-toggle input:checked \+ \.switch-ui\s*\{[^}]*background: var\(--focus\);/s);
  assert.match(styles, /\.brand-mark\s*\{[^}]*background: transparent;/s);
  assert.match(styles, /\.welcome-mark\s*\{[^}]*background: transparent;/s);
  assert.match(styles, /\.avatar\s*\{[^}]*background: var\(--terracotta\);[^}]*color: var\(--ivory\);/s);
  assert.match(styles, /\.account-avatar/);
  assert.match(html, /src="\/assets\/bridge-logo\.png"/);
  assert.match(html, /class="brand-logo"/);
  assert.match(html, /class="welcome-logo"/);
  assert.doesNotMatch(html, /class="claude-crab"/);
  assert.doesNotMatch(styles, /\.claude-crab/);
  assert.doesNotMatch(styles, /--claude-orange/);
  assert.doesNotMatch(styles, /linear-gradient\(135deg, var\(--claude-orange\)/);
  assert.doesNotMatch(styles, /#b85f3d/);
});

test("web UI serves bundled design-system font assets through a guarded asset route", () => {
  const main = fs.readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  const styles = stylesCss();

  assert.match(styles, /\/assets\/fonts\/69971a2e55d24d61bc045b1a_AnthropicMono-Roman-Web\.woff2/);
  assert.match(main, /url\.pathname\.startsWith\("\/assets\/"\)/);
  assert.match(main, /const normalizedRoot = path\.resolve\(assetRoot\)/);
  assert.match(main, /!assetPath\.startsWith\(normalizedRoot \+ path\.sep\)/);
  assert.match(main, /"\.woff2": "font\/woff2"/);
});

test("web UI declares every DOM id used by the app shell", () => {
  const html = indexHtml();
  const js = appJs();
  const ids = [...js.matchAll(/document\.getElementById\("([^"]+)"\)/g)].map((match) => match[1]);
  for (const id of new Set(ids)) {
    assert.match(html, new RegExp('id="' + id + '"'), "missing #" + id);
  }
});
