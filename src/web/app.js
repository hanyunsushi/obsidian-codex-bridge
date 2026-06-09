export function appJs() {
  return `const storage = {
  session: "obsidian-codex-bridge-session",
  apiToken: "obsidian-codex-bridge-api-token",
};

const state = {
  settings: null,
  publicState: null,
  user: null,
  sessionToken: localStorage.getItem(storage.session) || "",
  messages: [],
  historyThreads: [],
  currentThreadId: null,
  triageRecords: [],
  adminUsers: [],
  adminScopes: [],
  backupSettings: null,
  authMode: "login",
  pending2FA: null,
  route: "chat",
};

const CLAUDE_THINKING_VERBS = Object.freeze([
  "Accomplishing",
  "Actioning",
  "Actualizing",
  "Architecting",
  "Baking",
  "Beaming",
  "Beboppin",
  "Befuddling",
  "Billowing",
  "Blanching",
  "Bloviating",
  "Boogieing",
  "Boondoggling",
  "Booping",
  "Bootstrapping",
  "Brewing",
  "Bunning",
  "Burrowing",
  "Calculating",
  "Canoodling",
  "Caramelizing",
  "Cascading",
  "Catapulting",
  "Cerebrating",
  "Channeling",
  "Channelling",
  "Choreographing",
  "Churning",
  "Clauding",
  "Coalescing",
  "Cogitating",
  "Combobulating",
  "Composing",
  "Computing",
  "Concocting",
  "Considering",
  "Contemplating",
  "Cooking",
  "Crafting",
  "Creating",
  "Crunching",
  "Crystallizing",
  "Cultivating",
  "Deciphering",
  "Deliberating",
  "Determining",
  "Dilly-dallying",
  "Discombobulating",
  "Doing",
  "Doodling",
  "Drizzling",
  "Ebbing",
  "Effecting",
  "Elucidating",
  "Embellishing",
  "Enchanting",
  "Envisioning",
  "Evaporating",
  "Fermenting",
  "Fiddle-faddling",
  "Finagling",
  "Flambéing",
  "Flibbertigibbeting",
  "Flowing",
  "Flummoxing",
  "Fluttering",
  "Forging",
  "Forming",
  "Frolicking",
  "Frosting",
  "Gallivanting",
  "Galloping",
  "Garnishing",
  "Generating",
  "Gesticulating",
  "Germinating",
  "Gitifying",
  "Grooving",
  "Gusting",
  "Harmonizing",
  "Hashing",
  "Hatching",
  "Herding",
  "Honking",
  "Hullaballooing",
  "Hyperspacing",
  "Ideating",
  "Imagining",
  "Improvising",
  "Incubating",
  "Inferring",
  "Infusing",
  "Ionizing",
  "Jitterbugging",
  "Julienning",
  "Kneading",
  "Leavening",
  "Levitating",
  "Lollygagging",
  "Manifesting",
  "Marinating",
  "Meandering",
  "Metamorphosing",
  "Misting",
  "Moonwalking",
  "Moseying",
  "Mulling",
  "Mustering",
  "Musing",
  "Nebulizing",
  "Nesting",
  "Newspapering",
  "Noodling",
  "Nucleating",
  "Orbiting",
  "Orchestrating",
  "Osmosing",
  "Perambulating",
  "Percolating",
  "Perusing",
  "Philosophising",
  "Photosynthesizing",
  "Pollinating",
  "Pondering",
  "Pontificating",
  "Pouncing",
  "Precipitating",
  "Prestidigitating",
  "Processing",
  "Proofing",
  "Propagating",
  "Puttering",
  "Puzzling",
  "Quantumizing",
  "Razzle-dazzling",
  "Razzmatazzing",
  "Recombobulating",
  "Reticulating",
  "Roosting",
  "Ruminating",
  "Sautéeing",
  "Scampering",
  "Schlepping",
  "Scurrying",
  "Seasoning",
  "Shenaniganing",
  "Shimmying",
  "Simmering",
  "Skedaddling",
  "Sketching",
  "Slithering",
  "Smooshing",
  "Sock-hopping",
  "Spelunking",
  "Spinning",
  "Sprouting",
  "Stewing",
  "Sublimating",
  "Swirling",
  "Swooping",
  "Symbioting",
  "Synthesizing",
  "Tempering",
  "Thinking",
  "Thundering",
  "Tinkering",
  "Tomfoolering",
  "Topsy-turvying",
  "Transfiguring",
  "Transmuting",
  "Twisting",
  "Undulating",
  "Unfurling",
  "Unravelling",
  "Vibing",
  "Waddling",
  "Wandering",
  "Warping",
  "Whatchamacalliting",
  "Whirlpooling",
  "Whirring",
  "Whisking",
  "Wibbling",
  "Working",
  "Wrangling",
  "Zesting",
  "Zigzagging",
]);

let activeThoughtTimer = null;
let lastThinkingVerb = "";

const els = {
  appShell: document.getElementById("appShell"),
  chatView: document.getElementById("chatView"),
  scopePanel: document.getElementById("scopePanel"),
  qaPanel: document.getElementById("qaPanel"),
  triagePanel: document.getElementById("triagePanel"),
  accountsPanel: document.getElementById("accountsPanel"),
  backupPanel: document.getElementById("backupPanel"),
  sidebar: document.getElementById("sidebar"),
  scrim: document.getElementById("scrim"),
  collapseBtn: document.getElementById("collapseBtn"),
  openDrawerBtn: document.getElementById("openDrawerBtn"),
  closeDrawerBtn: document.getElementById("closeDrawerBtn"),
  modelTrigger: document.getElementById("modelTrigger"),
  modelMenu: document.getElementById("modelMenu"),
  currentModel: document.getElementById("currentModel"),
  accountBtn: document.getElementById("accountBtn"),
  sidebarFooter: document.getElementById("sidebarFooter"),
  accountMenu: document.getElementById("accountMenu"),
  promptInput: document.getElementById("promptInput"),
  sendBtn: document.getElementById("sendBtn"),
  composerForm: document.getElementById("composerForm"),
  composerNote: document.getElementById("composerNote"),
  thread: document.getElementById("thread"),
  messages: document.getElementById("messages"),
  historyList: document.getElementById("historyList"),
  historySearch: document.getElementById("historySearch"),
  newChatBtn: document.getElementById("newChatBtn"),
  topTitle: document.getElementById("topTitle"),
  serviceStatus: document.getElementById("serviceStatus"),
  statusUser: document.getElementById("statusUser"),
  qaCount: document.getElementById("qaCount"),
  scopeFocusBtn: document.getElementById("scopeFocusBtn"),
  stateBtn: document.getElementById("stateBtn"),
  policyBtn: document.getElementById("policyBtn"),
  policyMenu: document.getElementById("policyMenu"),
  toastRegion: document.getElementById("toastRegion"),
  shareBtn: document.getElementById("shareBtn"),
  scope: document.getElementById("scope"),
  scopeHint: document.getElementById("scopeHint"),
  token: document.getElementById("token"),
  reload: document.getElementById("reload"),
  qaPanelCount: document.getElementById("qaPanelCount"),
  qaList: document.getElementById("qaList"),
  triageAgentForm: document.getElementById("triageAgentForm"),
  triageAgentInput: document.getElementById("triageAgentInput"),
  triageAgentSend: document.getElementById("triageAgentSend"),
  triageAgentThread: document.getElementById("triageAgentThread"),
  triageStatus: document.getElementById("triageStatus"),
  triageList: document.getElementById("triageList"),
  triageReloadBtn: document.getElementById("triageReloadBtn"),
  accountsList: document.getElementById("accountsList"),
  accountsReloadBtn: document.getElementById("accountsReloadBtn"),
  backupForm: document.getElementById("backupForm"),
  backupAccountId: document.getElementById("backupAccountId"),
  backupBucket: document.getElementById("backupBucket"),
  backupApiToken: document.getElementById("backupApiToken"),
  backupClearToken: document.getElementById("backupClearToken"),
  backupRepoPath: document.getElementById("backupRepoPath"),
  backupSaveBtn: document.getElementById("backupSaveBtn"),
  backupDryRunBtn: document.getElementById("backupDryRunBtn"),
  backupRunBtn: document.getElementById("backupRunBtn"),
  backupScheduleEnabled: document.getElementById("backupScheduleEnabled"),
  backupScheduleTime: document.getElementById("backupScheduleTime"),
  backupInstallScheduleBtn: document.getElementById("backupInstallScheduleBtn"),
  backupScheduleInfo: document.getElementById("backupScheduleInfo"),
  backupStatus: document.getElementById("backupStatus"),
  backupResult: document.getElementById("backupResult"),
  authForm: document.getElementById("authForm"),
  authTitle: document.getElementById("authTitle"),
  loginEmail: document.getElementById("loginEmail"),
  login: document.getElementById("login"),
  registerPanel: document.getElementById("registerPanel"),
  verifyCode: document.getElementById("verifyCode"),
  sendVerifyCode: document.getElementById("sendVerifyCode"),
  openSub2Register: document.getElementById("openSub2Register"),
  showRegister: document.getElementById("showRegister"),
  showLogin: document.getElementById("showLogin"),
  totpPanel: document.getElementById("totpPanel"),
  totpCode: document.getElementById("totpCode"),
  complete2FA: document.getElementById("complete2FA"),
  loginPassword: document.getElementById("loginPassword"),
  logout: document.getElementById("logout"),
  sessionPanel: document.getElementById("sessionPanel"),
  userName: document.getElementById("userName"),
  userTrust: document.getElementById("userTrust"),
  sidebarAvatar: document.getElementById("accountBtn"),
  accountAvatar: document.getElementById("accountAvatar"),
  accountName: document.getElementById("accountName"),
  accountTrust: document.getElementById("accountTrust"),
  authHint: document.getElementById("authHint"),
};

els.token.value = localStorage.getItem(storage.apiToken) || "";

function headers({ json = true } = {}) {
  const next = {};
  if (json) next["Content-Type"] = "application/json";
  const apiToken = els.token.value.trim();
  if (apiToken) next.Authorization = "Bearer " + apiToken;
  if (state.sessionToken) next["X-Bridge-Session"] = state.sessionToken;
  return next;
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: {
      ...headers(),
      ...(options.headers || {}),
    },
  });
  const payload = await readJsonResponse(res);
  if (!res.ok) throw new Error(payload.error || res.statusText);
  return payload;
}

async function readJsonResponse(res) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { error: text };
  }
}

function openDrawer() {
  els.sidebar.classList.add("mobile-open");
  els.scrim.classList.add("open");
}

function closeDrawer() {
  els.sidebar.classList.remove("mobile-open");
  els.scrim.classList.remove("open");
}

function closeMenus() {
  els.modelMenu.classList.remove("open");
  els.accountMenu.classList.remove("open");
  els.modelTrigger.setAttribute("aria-expanded", "false");
  els.policyMenu.hidden = true;
  els.policyBtn.setAttribute("aria-expanded", "false");
}

function setActiveNav(view) {
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.view === view);
  });
}

function isCurrentUserAdmin() {
  const role = String(state.user?.role || "").trim().toLowerCase();
  return state.user?.isAdmin === true || role === "admin" || role === "administrator" || role === "owner";
}

function setRoute(view) {
  let next = view === "scope" || view === "qa" || view === "triage" || view === "accounts" || view === "backup" ? view : "chat";
  if ((next === "accounts" || next === "backup") && !isCurrentUserAdmin()) next = "chat";
  state.route = next;
  setActiveNav(next);
  els.chatView.hidden = next !== "chat";
  els.scopePanel.hidden = next !== "scope";
  els.qaPanel.hidden = next !== "qa";
  els.triagePanel.hidden = next !== "triage";
  els.accountsPanel.hidden = next !== "accounts";
  els.backupPanel.hidden = next !== "backup";
  closeMenus();
  if (next === "scope") {
    els.topTitle.textContent = "知识范围";
  } else if (next === "qa") {
    els.topTitle.textContent = "QA 沉淀";
  } else if (next === "triage") {
    els.topTitle.textContent = "Knowledge Triage";
  } else if (next === "accounts") {
    els.topTitle.textContent = "账号管理";
  } else if (next === "backup") {
    els.topTitle.textContent = "灾备";
  } else {
    updateScopeHint();
  }
}

function setStatus(text, kind = "") {
  els.currentModel.textContent = text;
  els.currentModel.className = "model-name" + (kind ? " bridge-" + kind : "");
  els.serviceStatus.textContent = text;
  els.serviceStatus.className = kind ? "bridge-" + kind : "";
}

function pickClaudeThinkingVerb() {
  if (!CLAUDE_THINKING_VERBS.length) return "Working";
  let next = CLAUDE_THINKING_VERBS[Math.floor(Math.random() * CLAUDE_THINKING_VERBS.length)];
  if (next === lastThinkingVerb && CLAUDE_THINKING_VERBS.length > 1) {
    const index = (CLAUDE_THINKING_VERBS.indexOf(next) + 17) % CLAUDE_THINKING_VERBS.length;
    next = CLAUDE_THINKING_VERBS[index];
  }
  lastThinkingVerb = next;
  return next;
}

function setThinkingMicrocopy(node, verb = pickClaudeThinkingVerb()) {
  const label = verb + "…";
  const word = node?.querySelector(".thinking-word");
  if (word) word.textContent = label;
  setStatus(label, "thinking");
}

function formatThoughtDuration(elapsedMs = 0) {
  const seconds = Math.max(1, Math.round(Number(elapsedMs || 0) / 1000));
  return seconds + "s";
}

function setThoughtMeta(node, elapsedMs) {
  const bubble = node?.querySelector(".bubble");
  if (!bubble) return;
  let meta = bubble.querySelector(".thought-meta");
  if (!meta) {
    meta = document.createElement("div");
    meta.className = "thought-meta";
    bubble.prepend(meta);
  }
  meta.textContent = "Thought for " + formatThoughtDuration(elapsedMs);
}

function stopThinkingMicrocopy(resetStatus = false) {
  if (activeThoughtTimer) {
    clearInterval(activeThoughtTimer);
    activeThoughtTimer = null;
  }
  if (resetStatus) setStatus("就绪", "status");
}

function startThinkingMicrocopy(node) {
  stopThinkingMicrocopy(false);
  const startedAt = Number(node?.dataset.thoughtStartedAt || Date.now());
  const verb = node?.dataset.thinkingVerb || pickClaudeThinkingVerb();
  if (node) node.dataset.thinkingVerb = verb;
  setThinkingMicrocopy(node, verb);
  setThoughtMeta(node, 0);
  activeThoughtTimer = setInterval(() => setThoughtMeta(node, Date.now() - startedAt), 1000);
  return () => stopThinkingMicrocopy(false);
}

function updateCollapseLabel() {
  const collapsed = els.appShell.classList.contains("sidebar-collapsed");
  const label = collapsed ? "展开侧边栏" : "折叠侧边栏";
  els.collapseBtn.setAttribute("aria-label", label);
  els.collapseBtn.title = label;
}

async function loadSettings() {
  setStatus("连接中");
  state.settings = await api("/api/settings");
  renderScopeOptions();
  setStatus("就绪", "status");
}

function renderScopeOptions() {
  els.scope.innerHTML = "";
  els.modelMenu.innerHTML = "";

  const scopes = visibleScopes();
  const previousScopeId = els.scope.value;
  if (!scopes.length) {
    els.scope.disabled = true;
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "暂无可访问范围";
    els.scope.appendChild(option);
    els.modelMenu.innerHTML = '<div class="model-empty">暂无可访问范围</div>';
    updateScopeHint();
    return;
  }

  els.scope.disabled = false;
  for (const scope of scopes) {
    const option = document.createElement("option");
    option.value = scope.id;
    option.textContent = scope.label || scope.id;
    els.scope.appendChild(option);

    const menuOption = document.createElement("button");
    menuOption.type = "button";
    menuOption.className = "model-option";
    menuOption.dataset.scopeId = scope.id;
    menuOption.innerHTML = '<strong></strong><span class="model-badge">范围</span><p></p>';
    menuOption.querySelector("strong").textContent = scope.label || scope.id;
    menuOption.querySelector("p").textContent = scope.description || scope.path || "";
    menuOption.addEventListener("click", () => {
      els.scope.value = scope.id;
      updateScopeHint();
      closeMenus();
    });
    els.modelMenu.appendChild(menuOption);
  }

  els.scope.value = scopes.some((scope) => scope.id === previousScopeId) ? previousScopeId : scopes[0].id;
  updateScopeHint();
}

function visibleScopes() {
  const scopes = state.settings?.scopes || [];
  if (!state.user) return scopes;
  if (!Array.isArray(state.user.allowedScopeIds)) return scopes;
  const allowed = new Set(state.user.allowedScopeIds);
  return scopes.filter((scope) => allowed.has(scope.id));
}

async function loadPublicState() {
  try {
    state.publicState = await api("/api/state");
    renderPublicState();
  } catch (error) {
    els.qaCount.textContent = "需授权";
  }
}

function renderPublicState() {
  const qaRecords = state.publicState?.qaRecords || [];
  els.qaCount.textContent = qaRecords.length + " 条";
  els.qaPanelCount.textContent = qaRecords.length + " 条";
  renderQaList(qaRecords);
}

function renderQaList(records) {
  if (!records.length) {
    els.qaList.innerHTML = '<div class="qa-empty">暂无 QA 记录。</div>';
    return;
  }
  els.qaList.innerHTML = "";
  for (const record of records.slice().reverse().slice(0, 20)) {
    const item = document.createElement("article");
    item.className = "qa-item";
    item.innerHTML = '<strong></strong><p></p><div class="qa-meta"></div>';
    item.querySelector("strong").textContent = record.question || "未命名问题";
    item.querySelector("p").textContent = record.answer || "";
    item.querySelector(".qa-meta").textContent = [
      record.scopeId || "scope",
      record.qaFile ? "已写入 QA" : "待沉淀",
      record.risk ? "风险：" + record.risk : "",
    ].filter(Boolean).join(" · ");
    els.qaList.appendChild(item);
  }
}

async function loadTriageRecords() {
  if (!state.user) {
    state.triageRecords = [];
    renderTriageList();
    return;
  }
  const result = await api("/api/triage/records");
  state.triageRecords = result.records || [];
  renderTriageList();
}

function renderTriageList() {
  if (!state.user) {
    els.triageList.innerHTML = '<div class="qa-empty">请先登录 Creeperxco 账号。</div>';
    return;
  }
  if (!state.triageRecords.length) {
    els.triageList.innerHTML = '<div class="qa-empty">暂无 triage 记录。</div>';
    return;
  }
  els.triageList.innerHTML = "";
  for (const record of state.triageRecords) {
    const item = document.createElement("article");
    item.className = "triage-item";
    item.dataset.recordId = record.id;
    item.innerHTML = '<div class="triage-head"><div><strong></strong><span></span></div><b></b></div><p></p><div class="triage-meta"></div><div class="triage-promote"><input class="triage-target" placeholder="正式文档路径，如 制度/某文档.md"><button class="bridge-full-btn secondary compact-action promote-triage" type="button">申请晋升</button></div><div class="triage-actions"></div>';
    item.querySelector("strong").textContent = record.tag || "#未分类";
    item.querySelector(".triage-head span").textContent = [record.userName || record.userId || "用户", record.scopeId || "scope"].join(" · ");
    item.querySelector(".triage-head b").textContent = triageStatusLabel(record.status);
    item.querySelector("p").textContent = record.content || "";
    item.querySelector(".triage-meta").textContent = [
      record.maturity || "raw",
      record.inboxFile ? "已写入 inbox" : "",
      record.promotionTarget ? "晋升：" + record.promotionTarget : "",
      record.promotionFile ? "已晋升" : "",
    ].filter(Boolean).join(" · ");

    const actions = item.querySelector(".triage-actions");
    if (isCurrentUserAdmin() && (record.status === "pending_write" || record.status === "pending_promotion")) {
      const confirm = document.createElement("button");
      confirm.className = "bridge-full-btn compact-action";
      confirm.type = "button";
      confirm.textContent = record.status === "pending_write" ? "确认写入" : "确认晋升";
      confirm.addEventListener("click", () => confirmTriage(record.id, confirm));
      actions.appendChild(confirm);
    }

    const promote = item.querySelector(".promote-triage");
    const target = item.querySelector(".triage-target");
    const canPromote = record.status === "written";
    promote.disabled = !canPromote;
    target.disabled = !canPromote;
    promote.textContent = isCurrentUserAdmin() ? "直接晋升" : "申请晋升";
    promote.addEventListener("click", () => promoteTriage(record.id, target.value, promote));
    els.triageList.appendChild(item);
  }
}

function triageStatusLabel(status) {
  if (status === "pending_write") return "待确认写入";
  if (status === "written") return "已写入";
  if (status === "pending_promotion") return "待确认晋升";
  if (status === "promoted") return "已晋升";
  return "未知";
}

function updateScopeHint() {
  const scope = state.settings?.scopes.find((item) => item.id === els.scope.value);
  if (!scope) {
    els.scopeHint.textContent = state.user ? "当前账号暂无可访问知识范围，请联系管理员。" : "登录后按账号权限显示可访问范围。";
    els.currentModel.textContent = "无可用范围";
    if (state.route === "chat") els.topTitle.textContent = "暂无可访问范围";
    updateSendState();
    return;
  }
  els.scopeHint.textContent = scope.description || scope.path || "";
  els.currentModel.textContent = scope.label || scope.id;
  if (state.route === "chat") els.topTitle.textContent = "范围：" + (scope.label || scope.id);
  document.querySelectorAll(".model-option").forEach((item) => {
    item.classList.toggle("active", item.dataset.scopeId === scope.id);
  });
}

async function loadCurrentUser() {
  if (!state.sessionToken) {
    setUser(null);
    return;
  }
  try {
    const result = await api("/api/auth/me");
    setUser(result.user);
    await loadHistory();
  } catch {
    state.sessionToken = "";
    localStorage.removeItem(storage.session);
    setUser(null);
  }
}

function setUser(user) {
  state.user = user || null;
  if (!state.user) {
    els.authForm.hidden = false;
    els.sessionPanel.hidden = true;
    state.pending2FA = null;
    setAuthMode("login");
    setUserText("未登录", "使用 Creeperxco 账号");
    els.authHint.textContent = "身份来自 Sub2；桥接端只保存会话、评分可信度和 QA 沉淀记录。";
    els.statusUser.textContent = "未登录";
    state.messages = [];
    state.historyThreads = [];
    state.currentThreadId = null;
    renderHistory();
    updateAdminNav();
    if (state.settings) renderScopeOptions();
    updateSendState();
    return;
  }

  els.authForm.hidden = true;
  els.sessionPanel.hidden = false;
  const name = state.user.displayName || state.user.loginName || state.user.id;
  const detail = "置信度 " + formatTrust(state.user.trust) + " · 评分 " + (state.user.ratings || 0) + " 次";
  setUserText(name, detail);
  els.statusUser.textContent = name;
  updateAdminNav();
  if (state.settings) renderScopeOptions();
  updateSendState();
}

function updateAdminNav() {
  document.querySelectorAll(".admin-only").forEach((item) => {
    item.hidden = !isCurrentUserAdmin();
  });
  if (!isCurrentUserAdmin() && (state.route === "accounts" || state.route === "backup")) setRoute("chat");
}

function setUserText(name, detail) {
  const avatarText = name === "未登录" ? "你" : initials(name);
  els.userName.textContent = name;
  els.userTrust.textContent = detail;
  els.accountName.textContent = name;
  els.accountTrust.textContent = detail;
  els.sidebarAvatar.textContent = avatarText;
  els.accountAvatar.textContent = avatarText;
}

function positionAccountMenu() {
  const anchor = els.sidebarFooter.getBoundingClientRect();
  const menu = els.accountMenu;
  const width = 320;
  const gap = 10;
  const viewportPadding = 12;
  const collapsed = els.appShell.classList.contains("sidebar-collapsed");
  const preferRight = anchor.right + gap + width <= window.innerWidth - viewportPadding;
  const left = collapsed && preferRight
    ? anchor.right + gap
    : Math.min(Math.max(anchor.left, viewportPadding), window.innerWidth - width - viewportPadding);
  const bottom = Math.max(window.innerHeight - anchor.bottom, viewportPadding);
  menu.style.left = left + "px";
  menu.style.right = "auto";
  menu.style.bottom = bottom + "px";
  menu.style.top = "auto";
}

function updateSendState() {
  const hasText = els.promptInput.value.trim().length > 0;
  const hasScope = Boolean(els.scope.value) && !els.scope.disabled;
  els.sendBtn.disabled = !state.user || !hasText || !hasScope;
  els.promptInput.placeholder = state.user ? "向 Obsidian Codex 提问..." : "请先登录 Creeperxco 账号";
  if (!state.user) {
    els.composerNote.textContent = "请先登录 Creeperxco 账号；身份用于评分可信度和 QA 沉淀。";
  } else if (!hasScope) {
    els.composerNote.textContent = "当前账号暂无可访问知识范围，请联系管理员分配权限。";
  } else {
    els.composerNote.textContent = "回答会显示来源；检索不到直接答案时可手动沉淀为 QA。";
  }
  updateTriageState();
}

function updateTriageState() {
  const hasText = els.triageAgentInput.value.trim().length > 0;
  els.triageAgentSend.disabled = !state.user || !hasText || !els.scope.value;
  if (!state.user) {
    els.triageStatus.textContent = "请先登录。";
  } else if (!els.scope.value) {
    els.triageStatus.textContent = "当前账号暂无可访问范围。";
  } else if (isCurrentUserAdmin()) {
    els.triageStatus.textContent = "管理员对话确认后可直接写入当前范围 inbox。";
  } else {
    els.triageStatus.textContent = "Knowledge Triage 整理后会提交管理员确认写入。";
  }
}

function resizeComposer() {
  els.promptInput.style.height = "auto";
  els.promptInput.style.height = Math.min(els.promptInput.scrollHeight, 210) + "px";
}

function emptyStateHtml() {
  return '<div class="empty-state" id="emptyState"><div class="welcome"><div class="welcome-mark">OC</div><h1>今天查询哪个知识库？</h1><p>选择范围后提问。Bridge 会检索当前 Obsidian 片段，调用 codex-ai-agent 回答，并列出依据文件。</p><div class="prompt-grid"><button class="prompt-card" data-prompt="请概括当前知识范围里最重要的制度要点，并列出依据文件。" type="button"><strong>概括知识库要点</strong><span>从选定范围检索并总结关键信息。</span></button><button class="prompt-card" data-prompt="请根据知识库回答这个问题，并在最后列出依据文件。" type="button"><strong>带依据问答</strong><span>要求回答末尾显示实际使用来源。</span></button><button class="prompt-card" data-prompt="请检查知识库中是否有相关内容，不足请说明缺口。" type="button"><strong>核查资料缺口</strong><span>找不到依据时直接说明需要补充什么。</span></button><button class="prompt-card" data-prompt="请把这个复杂问题拆成判断步骤、风险点和处理建议。" type="button"><strong>拆解复杂问题</strong><span>适合高评分后确认沉淀成 QA。</span></button></div></div></div>';
}

function newThreadId() {
  if (globalThis.crypto?.randomUUID) return "thread_" + globalThis.crypto.randomUUID();
  return "thread_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
}

function clearThread() {
  state.currentThreadId = newThreadId();
  els.thread.innerHTML = emptyStateHtml();
  els.chatView.classList.add("is-empty");
  renderHistory();
  els.topTitle.textContent = "新问答";
  bindPromptCards();
}

function bindPromptCards(root = document) {
  root.querySelectorAll(".prompt-card").forEach((card) => {
    if (card.dataset.bound) return;
    card.dataset.bound = "true";
    card.addEventListener("click", () => {
      els.promptInput.value = card.dataset.prompt || "";
      resizeComposer();
      updateSendState();
      els.promptInput.focus();
    });
  });
}

function removeEmptyState() {
  els.thread.querySelector(".empty-state")?.remove();
  els.chatView.classList.remove("is-empty");
}

function addMessage(role, text, type = role) {
  removeEmptyState();
  const node = document.createElement("article");
  node.className = "message " + type;
  if (type === "user") {
    node.innerHTML = '<div class="message-body"><div class="bubble"><div class="bridge-text"></div></div><div class="message-tools"><button class="tool-btn" type="button">复制</button></div></div><div class="message-avatar">你</div>';
  } else {
    node.innerHTML = '<div class="message-avatar">OC</div><div class="message-body"><div class="bubble"><div class="bridge-text"></div></div><div class="message-tools"><button class="tool-btn" type="button">复制</button></div></div>';
  }
  node.querySelector(".bridge-text").textContent = text;
  els.thread.appendChild(node);
  bindCopyButtons(node);
  scrollMessagesToBottom();
  return node;
}

function createTypingMessage() {
  const node = addMessage("assistant", "", "assistant");
  const verb = pickClaudeThinkingVerb();
  node.dataset.thoughtStartedAt = String(Date.now());
  node.dataset.thinkingVerb = verb;
  node.querySelector(".bubble").innerHTML = '<div class="thinking-line" aria-label="Claude Code 正在思考"><span class="thinking-word">Drizzling…</span><span class="typing" aria-hidden="true"><i></i><i></i><i></i></span></div>';
  node.querySelector(".thinking-word").textContent = verb + "…";
  return node;
}

function setAssistantText(node, text) {
  const bubble = node.querySelector(".bubble");
  let body = bubble.querySelector(".bridge-text");
  if (!body) {
    bubble.querySelector(".thinking-line")?.remove();
    body = document.createElement("div");
    body.className = "bridge-text";
    bubble.appendChild(body);
  }
  body.textContent = text;
}

function renderSources(messageNode, sources) {
  if (!sources.length) return;
  const bubble = messageNode.querySelector(".bubble");
  const src = bubble.querySelector(".sources-box") || bubble.appendChild(document.createElement("div"));
  src.className = "sources-box";
  src.textContent = "来源：" + sources.join("；");
}

function setRatingPreview(box, value) {
  [...box.querySelectorAll("button")].forEach((item, idx) => item.classList.toggle("preview", idx < value));
}

function addRating(node, message) {
  const bubble = node.querySelector(".bubble");
  const box = document.createElement("div");
  box.className = "rating-row";
  box.textContent = "评价回答：";
  for (let i = 1; i <= 5; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "★";
    btn.title = String(i);
    btn.addEventListener("mouseenter", () => setRatingPreview(box, i));
    btn.addEventListener("click", async () => {
      try {
        const result = await api("/api/rate", {
          method: "POST",
          body: JSON.stringify({ messageId: message.id, stars: i }),
        });
        setRatingPreview(box, 0);
        [...box.querySelectorAll("button")].forEach((item, idx) => item.classList.toggle("active", idx < i));
        const note = box.querySelector(".rating-note") || box.appendChild(document.createElement("span"));
        note.className = "rating-note";
        note.textContent = "已记录评分";
        if (result.user && state.user?.id === result.user.id) setUser(result.user);
        await loadHistory();
        await loadPublicState();
      } catch (error) {
        showInlineError(error.message);
      }
    });
    box.appendChild(btn);
  }
  box.addEventListener("mouseleave", () => setRatingPreview(box, 0));
  bubble.appendChild(box);
}

function renderQaSuggestion(messageNode, message, suggestion) {
  const bubble = messageNode.querySelector(".bubble") || messageNode;
  bubble.querySelector(".qa-confirm")?.remove();
  if (message?.qaDismissed === true || suggestion?.dismissed === true) return;
  if (!suggestion?.canConfirm) return;

  const box = document.createElement("div");
  box.className = "qa-confirm";
  box.innerHTML = '<div><strong>检测到知识库空白，是否将本 Q&A 写入知识库？</strong><span>写入后会进入当前知识范围的 QA 文件，后续检索可复用。</span></div><div class="qa-confirm-actions"><button class="qa-confirm-yes" type="button">写入 QA</button><button class="qa-confirm-no" type="button">暂不写入</button></div>';
  const note = box.querySelector("span");
  box.querySelector(".qa-confirm-yes").addEventListener("click", async () => {
    const button = box.querySelector(".qa-confirm-yes");
    button.disabled = true;
    note.textContent = "正在写入当前知识范围...";
    try {
      const result = await api("/api/qa/confirm", {
        method: "POST",
        body: JSON.stringify({ messageId: message.id }),
      });
      note.textContent = result.message?.qaFile ? "已写入 QA。" : "已确认。";
      box.classList.add("is-done");
      button.hidden = true;
      box.querySelector(".qa-confirm-no").hidden = true;
      await loadHistory();
      await loadPublicState();
    } catch (error) {
      note.textContent = error.message;
      button.disabled = false;
    }
  });
  box.querySelector(".qa-confirm-no").addEventListener("click", () => {
    const button = box.querySelector(".qa-confirm-no");
    button.disabled = true;
    note.textContent = "已记住本次选择...";
    api("/api/qa/dismiss", {
      method: "POST",
      body: JSON.stringify({ messageId: message.id }),
    }).then(async (result) => {
      Object.assign(message, result.message || {});
      message.qaDismissed = true;
      message.qaSuggestion = result.qaSuggestion || message.qaSuggestion || { canConfirm: false, dismissed: true };
      state.messages = state.messages.map((item) => item.id === message.id ? { ...item, ...message } : item);
      box.remove();
      await loadHistory();
    }).catch((error) => {
      note.textContent = error.message;
      button.disabled = false;
    });
  });
  bubble.appendChild(box);
}

function parseSse(buffer, onEvent) {
  const parts = buffer.split("\\n\\n");
  const rest = parts.pop();
  for (const part of parts) {
    let event = "message";
    let data = "";
    for (const line of part.split("\\n")) {
      if (line.startsWith("event:")) event = line.slice(6).trim();
      if (line.startsWith("data:")) data += line.slice(5).trim();
    }
    if (data) onEvent(event, JSON.parse(data));
  }
  return rest;
}

async function ask(question) {
  if (!state.user) throw new Error("请先登录 Creeperxco 账号。");
  state.currentThreadId = state.currentThreadId || newThreadId();
  addMessage("user", question, "user");
  const assistant = createTypingMessage();
  let buffer = "";
  let finalMessage = null;
  let streamError = null;
  let hasDelta = false;
  const stopThinking = startThinkingMicrocopy(assistant);

  try {
    const res = await fetch("/api/ask/stream", {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ scopeId: els.scope.value, question, threadId: state.currentThreadId }),
    });
    if (!res.ok || !res.body) {
      const payload = await readJsonResponse(res);
      throw new Error(payload.error || "请求失败");
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      buffer = parseSse(buffer, (event, data) => {
        if (event === "provider_event" && data.delta) {
          if (!hasDelta) {
            hasDelta = true;
            stopThinking();
            setStatus("Working…", "thinking");
          }
          const current = assistant.querySelector(".bridge-text")?.textContent || "";
          setAssistantText(assistant, current + data.delta);
        }
        if (event === "retrieval") renderSources(assistant, data.sources || []);
        if (event === "message") finalMessage = data;
        if (event === "error") streamError = new Error(data.error || "请求失败");
      });
      scrollMessagesToBottom();
    }

    if (streamError) throw streamError;
    if (finalMessage) {
      state.currentThreadId = finalMessage.threadId || state.currentThreadId;
      setThoughtMeta(assistant, finalMessage.elapsedMs);
      setAssistantText(assistant, finalMessage.answer);
      renderSources(assistant, finalMessage.sources || []);
      addRating(assistant, finalMessage);
      renderQaSuggestion(assistant, finalMessage, finalMessage.qaSuggestion);
      state.messages = [finalMessage, ...state.messages.filter((item) => item.id !== finalMessage.id)].slice(0, 50);
      await loadHistory();
      await loadPublicState();
    } else if (!assistant.querySelector(".bridge-text")?.textContent.trim()) {
      setThoughtMeta(assistant, Date.now() - Number(assistant.dataset.thoughtStartedAt || Date.now()));
      setAssistantText(assistant, "没有收到回答。");
    }
    updateScopeHint();
    setStatus("就绪", "status");
  } finally {
    stopThinking();
  }
}

async function loadHistory() {
  if (!state.user) {
    state.messages = [];
    renderHistory();
    return;
  }
  const result = await api("/api/history");
  state.messages = result.messages || [];
  state.historyThreads = result.threads || groupClientHistory(state.messages);
  renderHistory();
}

function renderHistory() {
  if (!state.historyThreads.length) {
    els.historyList.innerHTML = '<div class="history-empty">暂无记录。登录后发送的问题会显示在这里。</div>';
    return;
  }
  els.historyList.innerHTML = "";
  for (const thread of state.historyThreads) {
    const row = document.createElement("article");
    row.className = "history-row";
    row.dataset.title = [thread.title, ...(thread.messages || []).map((message) => message.question)].join(" ");
    row.innerHTML = '<button class="history-open" type="button"><span class="history-title"></span><span class="history-meta"><span></span><span></span></span></button><button class="history-delete" type="button" aria-label="删除历史对话" title="删除历史对话"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 4h6m-8 4h10m-9 0 .7 12h6.6L16 8M10 11v6m4-6v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
    row.querySelector(".history-title").textContent = thread.title || "未命名问答";
    const meta = row.querySelectorAll(".history-meta span");
    meta[0].textContent = (thread.scopeId || "问答") + (thread.messageCount > 1 ? " · " + thread.messageCount + " 条" : "");
    meta[1].textContent = formatHistoryTime(thread.updatedAt || thread.createdAt);
    row.querySelector(".history-open").addEventListener("click", () => {
      openHistoryThread(thread);
      closeDrawer();
    });
    row.querySelector(".history-delete").addEventListener("click", (event) => {
      event.stopPropagation();
      deleteHistoryThread(thread, event.currentTarget);
    });
    els.historyList.appendChild(row);
  }
}

async function deleteHistoryThread(thread, button) {
  if (!thread?.id || !button) return;
  if (button.dataset.confirming !== "true") {
    button.dataset.confirming = "true";
    button.classList.add("is-confirming");
    button.setAttribute("aria-label", "再次点击确认删除历史对话");
    button.title = "再次点击确认删除";
    clearTimeout(button._confirmTimer);
    button._confirmTimer = setTimeout(() => {
      button.dataset.confirming = "false";
      button.classList.remove("is-confirming");
      button.setAttribute("aria-label", "删除历史对话");
      button.title = "删除历史对话";
    }, 2400);
    return;
  }

  clearTimeout(button._confirmTimer);
  button.disabled = true;
  try {
    const result = await api("/api/history/" + encodeURIComponent(thread.id), {
      method: "DELETE",
      body: "{}",
    });
    state.messages = result.messages || [];
    state.historyThreads = result.threads || groupClientHistory(state.messages);
    if (state.currentThreadId === thread.id) clearThread();
    else renderHistory();
    showToast("历史对话已删除", "success");
  } catch (error) {
    button.disabled = false;
    button.dataset.confirming = "false";
    button.classList.remove("is-confirming");
    button.setAttribute("aria-label", "删除历史对话");
    button.title = "删除历史对话";
    showInlineError(error.message);
  }
}

function openHistoryThread(thread) {
  setRoute("chat");
  state.currentThreadId = thread.id || newThreadId();
  els.thread.innerHTML = "";
  els.chatView.classList.remove("is-empty");
  for (const item of (thread.messages || [])) {
    addMessage("user", item.question, "user");
    const assistant = addMessage("assistant", item.answer || "", "assistant");
    setThoughtMeta(assistant, item.elapsedMs);
    renderSources(assistant, item.sources || []);
    addRating(assistant, item);
    renderQaSuggestion(assistant, item, item.qaSuggestion);
  }
  els.topTitle.textContent = "历史问答";
  scrollMessagesToBottom();
}

function groupClientHistory(messages) {
  const groups = new Map();
  for (const item of messages || []) {
    const id = item.threadId || "legacy_" + item.id;
    const group = groups.get(id) || { id, messages: [] };
    group.messages.push(item);
    groups.set(id, group);
  }
  return [...groups.values()].map((group) => {
    const messages = group.messages.slice().sort((a, b) => Date.parse(a.createdAt || "") - Date.parse(b.createdAt || ""));
    const first = messages[0] || {};
    const last = messages[messages.length - 1] || first;
    return {
      id: group.id,
      title: first.question || "未命名问答",
      scopeId: last.scopeId || "",
      createdAt: first.createdAt || "",
      updatedAt: last.createdAt || first.createdAt || "",
      messageCount: messages.length,
      messages,
    };
  }).sort((a, b) => Date.parse(b.updatedAt || "") - Date.parse(a.updatedAt || ""));
}

function formatHistoryTime(value) {
  const timestamp = Date.parse(value || "");
  if (!Number.isFinite(timestamp)) return "历史";
  const date = new Date(timestamp);
  return date.toLocaleDateString("zh-CN", { month: "2-digit", day: "2-digit" }) + " " +
    date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
}

function setAuthMode(mode) {
  state.authMode = mode === "register" ? "register" : "login";
  const isRegister = state.authMode === "register";
  els.authTitle.textContent = isRegister ? "Creeperxco 注册" : "Creeperxco 登录";
  els.login.textContent = isRegister ? "注册" : "登录";
  els.loginPassword.autocomplete = isRegister ? "new-password" : "current-password";
  els.registerPanel.hidden = !isRegister;
  els.showRegister.hidden = isRegister;
  els.showLogin.hidden = !isRegister;
  els.totpPanel.hidden = true;
  state.pending2FA = null;
  if (!isRegister) els.verifyCode.value = "";
  els.authHint.textContent = isRegister
    ? "注册需要邮箱验证码；已有账号请返回登录。"
    : "登录只需要 Creeperxco 邮箱和密码；注册验证码只在创建账号时使用。";
}

async function submitAuth(mode) {
  const email = els.loginEmail.value.trim();
  const password = els.loginPassword.value;
  const isRegister = mode === "register";
  const verifyCode = isRegister ? els.verifyCode.value.trim() : "";
  if (!email || !password) {
    els.authHint.textContent = "请输入邮箱和密码。";
    return;
  }
  if (isRegister && !verifyCode) {
    els.authHint.textContent = "请先输入邮箱验证码；如未收到，请在 Sub2 注册页完成。";
    return;
  }
  const result = await api(isRegister ? "/api/auth/register" : "/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password, verifyCode }),
  });
  if (result.requires_2fa) {
    state.pending2FA = result.tempToken;
    state.authMode = "login";
    els.registerPanel.hidden = true;
    els.showRegister.hidden = false;
    els.showLogin.hidden = true;
    els.totpPanel.hidden = false;
    els.authHint.textContent = "该 Sub2 账号需要二步验证，请输入动态码。";
    els.totpCode.focus();
    return;
  }
  finishAuth(result);
}

function finishAuth(result) {
  state.sessionToken = result.sessionToken;
  localStorage.setItem(storage.session, state.sessionToken);
  els.loginPassword.value = "";
  els.verifyCode.value = "";
  els.totpCode.value = "";
  state.pending2FA = null;
  els.totpPanel.hidden = true;
  setAuthMode("login");
  setUser(result.user);
  els.accountMenu.classList.remove("open");
  loadHistory().catch((error) => showInlineError(error.message));
  showToast("登录成功", "success");
}

async function sendVerifyCode() {
  const email = els.loginEmail.value.trim();
  if (!email) {
    els.authHint.textContent = "请先输入邮箱。";
    return;
  }
  els.sendVerifyCode.disabled = true;
  const old = els.sendVerifyCode.textContent;
  els.sendVerifyCode.textContent = "发送中";
  try {
    const result = await api("/api/auth/send-verify-code", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
    els.authHint.textContent = result.countdown
      ? "验证码已发送，请检查邮箱。" + result.countdown + " 秒后可重发。"
      : (result.message || "验证码已发送，请检查邮箱。");
  } finally {
    els.sendVerifyCode.disabled = false;
    els.sendVerifyCode.textContent = old;
  }
}

async function complete2FA() {
  const totpCode = els.totpCode.value.trim();
  if (!state.pending2FA || !totpCode) {
    els.authHint.textContent = "请输入二步验证码。";
    return;
  }
  const result = await api("/api/auth/login/2fa", {
    method: "POST",
    body: JSON.stringify({ tempToken: state.pending2FA, totpCode }),
  });
  finishAuth(result);
}

async function loadAccounts() {
  if (!isCurrentUserAdmin()) {
    els.accountsList.innerHTML = '<div class="qa-empty">只有 Sub2 管理员可以管理账号权限。</div>';
    return;
  }
  els.accountsList.innerHTML = '<div class="qa-empty">正在加载用户...</div>';
  const result = await api("/api/admin/users");
  state.adminUsers = result.users || [];
  state.adminScopes = result.scopes || state.settings?.scopes || [];
  renderAccountsList();
}

function renderAccountsList() {
  if (!isCurrentUserAdmin()) {
    els.accountsList.innerHTML = '<div class="qa-empty">只有 Sub2 管理员可以管理账号权限。</div>';
    return;
  }
  if (!state.adminUsers.length) {
    els.accountsList.innerHTML = '<div class="qa-empty">暂无用户。用户首次用 Creeperxco 登录后会出现在这里。</div>';
    return;
  }

  els.accountsList.innerHTML = "";
  for (const user of state.adminUsers) {
    const item = document.createElement("article");
    item.className = "account-item";
    item.dataset.userId = user.id;
    const name = user.displayName || user.loginName || user.id;
    const meta = [user.loginName || user.email || user.id, user.role || "user"].filter(Boolean).join(" · ");
    item.innerHTML = '<div class="account-row-head"><div class="account-name"><strong></strong><span></span></div><span class="account-role"></span></div><div class="scope-checks"></div><div class="account-actions"><button class="bridge-full-btn secondary compact-action save-permissions" type="button">保存权限</button><span class="permission-note"></span></div>';
    item.querySelector("strong").textContent = name;
    item.querySelector(".account-name span").textContent = meta;
    item.querySelector(".account-role").textContent = user.isAdmin ? "管理员" : "普通用户";

    const checks = item.querySelector(".scope-checks");
    const allowed = new Set(user.allowedScopeIds || []);
    for (const scope of state.adminScopes) {
      const label = document.createElement("label");
      label.className = "scope-check";
      label.innerHTML = '<input type="checkbox"><span></span><small></small>';
      const input = label.querySelector("input");
      input.value = scope.id;
      input.checked = user.isAdmin || allowed.has(scope.id);
      input.disabled = user.isAdmin;
      label.querySelector("span").textContent = scope.label || scope.id;
      label.querySelector("small").textContent = scope.description || scope.path || scope.id;
      checks.appendChild(label);
    }

    const save = item.querySelector(".save-permissions");
    const note = item.querySelector(".permission-note");
    if (user.isAdmin) {
      save.disabled = true;
      note.textContent = "管理员默认拥有全部范围。";
    } else {
      note.textContent = user.hasExplicitPermissions ? "已启用显式权限。" : "未单独设置时沿用全部范围。";
      save.addEventListener("click", async () => {
        const scopeIds = [...checks.querySelectorAll("input:checked")].map((input) => input.value);
        save.disabled = true;
        note.textContent = "保存中...";
        try {
          const result = await api("/api/admin/users/" + encodeURIComponent(user.id) + "/permissions", {
            method: "PUT",
            body: JSON.stringify({ scopeIds }),
          });
          state.adminUsers = state.adminUsers.map((itemUser) => itemUser.id === result.user.id ? result.user : itemUser);
          renderAccountsList();
        } catch (error) {
          note.textContent = error.message;
          save.disabled = false;
        }
      });
    }

    els.accountsList.appendChild(item);
  }
}

async function loadBackupSettings() {
  if (!isCurrentUserAdmin()) {
    els.backupStatus.textContent = "只有 Sub2 管理员可以配置灾备。";
    els.backupResult.textContent = "无权限。";
    return;
  }
  els.backupStatus.textContent = "正在加载灾备配置...";
  const result = await api("/api/admin/backup");
  state.backupSettings = result;
  renderBackupSettings();
}

function renderBackupSettings() {
  const config = state.backupSettings || {};
  els.backupAccountId.value = config.accountId || "";
  els.backupBucket.value = config.bucket || "";
  els.backupRepoPath.value = config.repoPath || "";
  els.backupApiToken.value = "";
  els.backupClearToken.checked = false;
  const schedule = config.schedule || {};
  els.backupScheduleEnabled.checked = schedule.enabled === true;
  els.backupScheduleTime.value = schedule.time || "03:00";
  els.backupScheduleInfo.textContent = formatBackupScheduleInfo(schedule);
  els.backupStatus.textContent = [
    config.hasToken ? "Token 已保存在 macOS Keychain。" : "尚未保存 Token。",
    config.keychainService ? "Keychain: " + config.keychainService : "",
  ].filter(Boolean).join(" ");
}

async function saveBackupSettings() {
  if (!isCurrentUserAdmin()) throw new Error("只有 Sub2 管理员可以配置灾备。");
  els.backupSaveBtn.disabled = true;
  els.backupStatus.textContent = "正在保存...";
  try {
    const result = await api("/api/admin/backup", {
      method: "PUT",
      body: JSON.stringify({
        accountId: els.backupAccountId.value.trim(),
        bucket: els.backupBucket.value.trim(),
        apiToken: els.backupApiToken.value.trim(),
        clearToken: els.backupClearToken.checked,
        repoPath: els.backupRepoPath.value.trim(),
        schedule: readBackupScheduleForm(),
      }),
    });
    state.backupSettings = result;
    renderBackupSettings();
    showToast("灾备配置已保存", "success");
  } finally {
    els.backupSaveBtn.disabled = false;
  }
}

async function runBackup(dryRun) {
  if (!isCurrentUserAdmin()) throw new Error("只有 Sub2 管理员可以执行灾备。");
  const button = dryRun ? els.backupDryRunBtn : els.backupRunBtn;
  const other = dryRun ? els.backupRunBtn : els.backupDryRunBtn;
  button.disabled = true;
  other.disabled = true;
  els.backupResult.textContent = dryRun ? "正在执行 dry-run..." : "正在上传到 Cloudflare R2...";
  try {
    const result = await api("/api/admin/backup/run", {
      method: "POST",
      body: JSON.stringify({ dryRun }),
    });
    els.backupResult.textContent = formatBackupResult(result);
    showToast(dryRun ? "Dry-run 完成" : "灾备已上传", "success");
  } finally {
    button.disabled = false;
    other.disabled = false;
  }
}

function readBackupScheduleForm() {
  return {
    enabled: els.backupScheduleEnabled.checked,
    time: els.backupScheduleTime.value || "03:00",
  };
}

async function installBackupSchedule() {
  if (!isCurrentUserAdmin()) throw new Error("只有 Sub2 管理员可以安装每日灾备。");
  els.backupInstallScheduleBtn.disabled = true;
  els.backupScheduleInfo.textContent = "正在保存并安装每日任务...";
  try {
    await saveBackupSettings();
    const result = await api("/api/admin/backup/schedule/install", {
      method: "POST",
      body: JSON.stringify({ schedule: readBackupScheduleForm() }),
    });
    state.backupSettings = result;
    renderBackupSettings();
    els.backupResult.textContent = formatBackupScheduleInstall(result);
    showToast(result.message || "每日灾备已安装", "success");
  } finally {
    els.backupInstallScheduleBtn.disabled = false;
  }
}

function formatBackupScheduleInfo(schedule = {}) {
  const status = schedule.enabled ? "已开启" : "未开启";
  const time = schedule.time || "03:00";
  const installed = schedule.installed ? "LaunchAgent 已安装" : "LaunchAgent 未安装";
  const path = schedule.launchAgentPath ? " · " + schedule.launchAgentPath : "";
  return status + " · 每日 " + time + " · " + installed + path;
}

function formatBackupScheduleInstall(result) {
  const schedule = result.schedule || {};
  const installed = result.installed || {};
  return [
    result.message || "每日灾备任务已安装。",
    "时间: " + (schedule.time || "03:00"),
    "LaunchAgent: " + (installed.launchAgentPath || schedule.launchAgentPath || "未知"),
    "日志: " + (installed.logPath || schedule.logPath || "未知"),
  ].join("\\n");
}

function formatBackupResult(result) {
  const lines = [
    result.dryRun ? "Dry-run 结果" : "R2 上传结果",
    "状态: " + (result.ok ? "OK" : "FAILED"),
    "对象: " + (result.object || "未生成"),
  ];
  if (result.archive) lines.push("本地归档: " + result.archive);
  const files = result.files || [];
  if (files.length) {
    lines.push("", "备份清单:");
    files.forEach((file) => lines.push("- " + file));
  }
  return lines.join("\\n");
}

function openSub2Register() {
  const base = String(state.settings?.sub2?.frontendUrl || "http://127.0.0.1:8080").replace(/\\/+$/, "");
  window.open(base + "/register", "_blank", "noopener,noreferrer");
}

function togglePolicyMenu(event) {
  event.stopPropagation();
  const shouldOpen = els.policyMenu.hidden;
  closeMenus();
  els.policyMenu.hidden = !shouldOpen;
  els.policyBtn.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
}

function showInlineError(message) {
  setStatus("失败", "error");
  addMessage("assistant", message, "error");
}

function showToast(message, kind = "status") {
  if (!els.toastRegion) return;
  const toast = document.createElement("div");
  toast.className = "toast " + kind;
  toast.textContent = message;
  els.toastRegion.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("show"));
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 180);
  }, 1800);
}

function addTriageAgentMessage(role, text, meta = "") {
  const item = document.createElement("article");
  item.className = "triage-agent-message " + role;
  item.innerHTML = '<strong></strong><p></p><small></small>';
  item.querySelector("strong").textContent = role === "user" ? "你" : "Knowledge Triage";
  item.querySelector("p").textContent = text;
  const small = item.querySelector("small");
  if (meta) small.textContent = meta;
  else small.remove();
  els.triageAgentThread.appendChild(item);
  els.triageAgentThread.scrollTo({ top: els.triageAgentThread.scrollHeight, behavior: "smooth" });
  return item;
}

async function submitTriageAgent() {
  if (!state.user) throw new Error("请先登录 Creeperxco 账号。");
  const message = els.triageAgentInput.value.trim();
  if (!message) return;
  els.triageAgentInput.value = "";
  els.triageAgentSend.disabled = true;
  els.triageStatus.textContent = "Knowledge Triage 正在分诊...";
  addTriageAgentMessage("user", message);
  const pending = addTriageAgentMessage("agent", "正在读取当前范围并整理写入建议...");
  const result = await api("/api/triage/agent", {
    method: "POST",
    body: JSON.stringify({
      scopeId: els.scope.value,
      message,
    }),
  });
  const meta = result.record
    ? (result.record.status === "written" ? "已写入 inbox" : "已进入管理员确认队列")
    : "未写入，等待补充";
  pending.querySelector("p").textContent = result.reply || "已完成分诊。";
  const small = pending.querySelector("small") || pending.appendChild(document.createElement("small"));
  small.textContent = meta;
  els.triageStatus.textContent = meta;
  if (result.record) {
    showToast(meta, "success");
    await loadTriageRecords();
  }
  updateTriageState();
}

async function confirmTriage(id, button) {
  button.disabled = true;
  button.textContent = "确认中";
  try {
    const result = await api("/api/triage/" + encodeURIComponent(id) + "/confirm", {
      method: "POST",
      body: "{}",
    });
    showToast(result.message || "已确认", "success");
    await loadTriageRecords();
  } catch (error) {
    showInlineError(error.message);
    button.disabled = false;
  }
}

async function promoteTriage(id, targetPath, button) {
  const target = String(targetPath || "").trim();
  if (!target) {
    showInlineError("请填写正式文档路径。");
    return;
  }
  button.disabled = true;
  const old = button.textContent;
  button.textContent = "提交中";
  try {
    const result = await api("/api/triage/" + encodeURIComponent(id) + "/promote", {
      method: "POST",
      body: JSON.stringify({ targetPath: target }),
    });
    showToast(result.message || "已提交晋升", "success");
    await loadTriageRecords();
  } catch (error) {
    showInlineError(error.message);
    button.disabled = false;
    button.textContent = old;
  }
}

function scrollMessagesToBottom() {
  els.messages.scrollTo({ top: els.messages.scrollHeight, behavior: "smooth" });
}

function bindCopyButtons(scope = document) {
  scope.querySelectorAll(".tool-btn").forEach((button) => {
    if (button.dataset.bound) return;
    button.dataset.bound = "true";
    button.addEventListener("click", async () => {
      const bubble = button.closest(".message-body")?.querySelector(".bubble");
      if (!bubble) return;
      try {
        await navigator.clipboard.writeText(bubble.innerText);
        const old = button.textContent;
        button.textContent = "已复制";
        setTimeout(() => button.textContent = old, 1000);
      } catch {}
    });
  });
}

function initials(name) {
  return String(name || "你").trim().slice(0, 2).toUpperCase();
}

function formatTrust(value) {
  const number = Number.isFinite(value) ? value : 1;
  return Math.round(number * 100) + "%";
}

els.collapseBtn.addEventListener("click", () => {
  els.appShell.classList.toggle("sidebar-collapsed");
  updateCollapseLabel();
  if (els.accountMenu.classList.contains("open")) positionAccountMenu();
});
els.openDrawerBtn.addEventListener("click", openDrawer);
els.closeDrawerBtn.addEventListener("click", closeDrawer);
els.scrim.addEventListener("click", closeDrawer);

els.modelTrigger.addEventListener("click", (event) => {
  event.stopPropagation();
  els.modelMenu.classList.toggle("open");
  els.accountMenu.classList.remove("open");
  els.policyMenu.hidden = true;
  els.policyBtn.setAttribute("aria-expanded", "false");
  els.modelTrigger.setAttribute("aria-expanded", els.modelMenu.classList.contains("open"));
});

function toggleAccount(event) {
  event.stopPropagation();
  els.accountMenu.classList.toggle("open");
  els.modelMenu.classList.remove("open");
  if (els.accountMenu.classList.contains("open")) positionAccountMenu();
}

els.accountBtn.addEventListener("click", toggleAccount);
els.sidebarFooter.addEventListener("click", (event) => {
  if (event.target.closest("button")) return;
  toggleAccount(event);
});
els.accountMenu.addEventListener("click", (event) => event.stopPropagation());
els.modelMenu.addEventListener("click", (event) => event.stopPropagation());
els.policyMenu.addEventListener("click", (event) => event.stopPropagation());
document.addEventListener("click", closeMenus);
window.addEventListener("resize", () => {
  if (els.accountMenu.classList.contains("open")) positionAccountMenu();
});

els.promptInput.addEventListener("input", () => {
  resizeComposer();
  updateSendState();
});
els.triageAgentInput.addEventListener("input", updateTriageState);

els.composerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = els.promptInput.value.trim();
  if (!text) return;
  els.promptInput.value = "";
  resizeComposer();
  updateSendState();
  try {
    await ask(text);
  } catch (error) {
    showInlineError(error.message);
  } finally {
    updateSendState();
  }
});

els.triageAgentForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await submitTriageAgent();
  } catch (error) {
    els.triageStatus.textContent = error.message;
    addTriageAgentMessage("agent", error.message, "请求失败");
  } finally {
    updateTriageState();
  }
});

els.authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await submitAuth(state.authMode);
  } catch (error) {
    els.authHint.textContent = error.message;
  }
});

els.showRegister.addEventListener("click", () => setAuthMode("register"));
els.showLogin.addEventListener("click", () => setAuthMode("login"));

els.sendVerifyCode.addEventListener("click", async () => {
  try {
    await sendVerifyCode();
  } catch (error) {
    els.authHint.textContent = error.message;
  }
});

els.complete2FA.addEventListener("click", async () => {
  try {
    await complete2FA();
  } catch (error) {
    els.authHint.textContent = error.message;
  }
});

els.openSub2Register.addEventListener("click", openSub2Register);

els.logout.addEventListener("click", async () => {
  try {
    await api("/api/auth/logout", { method: "POST", body: "{}" });
  } catch {}
  state.sessionToken = "";
  localStorage.removeItem(storage.session);
  setUser(null);
  clearThread();
});

els.scope.addEventListener("change", updateScopeHint);
els.reload.addEventListener("click", async () => {
  try {
    await loadSettings();
    await loadPublicState();
  } catch (error) {
    showInlineError(error.message);
  }
});
els.token.addEventListener("input", () => localStorage.setItem(storage.apiToken, els.token.value.trim()));
els.newChatBtn.addEventListener("click", () => {
  closeDrawer();
  setRoute("chat");
  clearThread();
});
els.scopeFocusBtn.addEventListener("click", () => {
  setRoute("scope");
  closeDrawer();
  els.scope.focus();
});
els.stateBtn.addEventListener("click", async () => {
  setRoute("qa");
  await loadPublicState();
});
els.policyBtn.addEventListener("click", togglePolicyMenu);
els.triageReloadBtn.addEventListener("click", async () => {
  try {
    await loadTriageRecords();
  } catch (error) {
    els.triageList.innerHTML = '<div class="qa-empty">' + error.message + '</div>';
  }
});
els.accountsReloadBtn.addEventListener("click", async () => {
  try {
    await loadAccounts();
  } catch (error) {
    els.accountsList.innerHTML = '<div class="qa-empty">' + error.message + '</div>';
  }
});
els.backupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await saveBackupSettings();
  } catch (error) {
    els.backupStatus.textContent = error.message;
  }
});
els.backupDryRunBtn.addEventListener("click", async () => {
  try {
    await runBackup(true);
  } catch (error) {
    els.backupResult.textContent = error.message;
  }
});
els.backupRunBtn.addEventListener("click", async () => {
  try {
    await runBackup(false);
  } catch (error) {
    els.backupResult.textContent = error.message;
  }
});
els.backupInstallScheduleBtn.addEventListener("click", async () => {
  try {
    await installBackupSchedule();
  } catch (error) {
    els.backupScheduleInfo.textContent = error.message;
  }
});
els.shareBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    const old = els.topTitle.textContent;
    els.topTitle.textContent = "已复制本地链接";
    setTimeout(() => els.topTitle.textContent = old, 1200);
  } catch {}
});
els.historySearch.addEventListener("input", () => {
  const query = els.historySearch.value.trim().toLowerCase();
  els.historyList.querySelectorAll(".history-row").forEach((row) => {
    row.style.display = row.dataset.title.toLowerCase().includes(query) ? "" : "none";
  });
});
document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", async () => {
    const view = item.dataset.view;
    setRoute(view);
    closeDrawer();
    if (view === "chat") {
      els.promptInput.focus();
    } else if (view === "scope") {
      els.scope.focus();
    } else if (view === "qa") {
      await loadPublicState();
    } else if (view === "triage") {
      await loadTriageRecords();
      updateTriageState();
    } else if (view === "accounts") {
      await loadAccounts();
    } else if (view === "backup") {
      await loadBackupSettings();
    }
  });
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeDrawer();
    closeMenus();
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    els.historySearch.focus();
    openDrawer();
  }
  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
    els.composerForm.requestSubmit();
  }
});

(async function init() {
  try {
    await loadSettings();
    await loadCurrentUser();
    await loadPublicState();
    await loadTriageRecords();
    bindPromptCards();
    resizeComposer();
    updateCollapseLabel();
    updateSendState();
    updateTriageState();
  } catch (error) {
    showInlineError(error.message);
  }
})();
`;
}
