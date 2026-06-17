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
  selectedMode: "chat",
  currentThreadMode: "chat",
  threadLocked: false,
  triageRecords: [],
  adminUsers: [],
  adminScopes: [],
  backupSettings: null,
  authMode: "login",
  pending2FA: null,
  route: "chat",
  pendingStoppedEdit: null,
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
let lastCcdLogoThinkingState = "";
let ccdLogoThinkingQueue = [];
const CCD_THINKING_SPEED_MULTIPLIER = 2;
const CCD_LOGO_THINKING_STATES = Object.freeze([
  "thinking",
  "waiting",
  "tickle",
  "orbiting",
  "writing",
  "shimmer",
  "entrance",
  "exit",
]);
let ccdLogoThinkingPromise = null;
let pendingChatAbortController = null;


const els = {
  appShell: document.getElementById("appShell"),
  chatView: document.getElementById("chatView"),
  scopePanel: document.getElementById("scopePanel"),
  qaPanel: document.getElementById("qaPanel"),
  systemPanel: document.getElementById("systemPanel"),
  triagePanel: document.getElementById("triagePanel"),
  accountsPanel: document.getElementById("accountsPanel"),
  backupPanel: document.getElementById("backupPanel"),
  sidebar: document.getElementById("sidebar"),
  scrim: document.getElementById("scrim"),
  collapseBtn: document.getElementById("collapseBtn"),
  openDrawerBtn: document.getElementById("openDrawerBtn"),
  closeDrawerBtn: document.getElementById("closeDrawerBtn"),
  accountBtn: document.getElementById("accountBtn"),
  sidebarFooter: document.getElementById("sidebarFooter"),
  accountMenu: document.getElementById("accountMenu"),
  promptInput: document.getElementById("promptInput"),
  sendBtn: document.getElementById("sendBtn"),
  composerForm: document.getElementById("composerForm"),
  composerNote: document.getElementById("composerNote"),
  scopePopupBtn: document.getElementById("scopePopupBtn"),
  scopePopupLabel: document.getElementById("scopePopupLabel"),
  scopePopup: document.getElementById("scopePopup"),
  scopePopupList: document.getElementById("scopePopupList"),
  scopePopupHint: document.getElementById("scopePopupHint"),
  chatModeBtn: document.getElementById("chatModeBtn"),
  chatModeLabel: document.getElementById("chatModeLabel"),
  modePopup: document.getElementById("modePopup"),
  modePopupList: document.getElementById("modePopupList"),
  modePopupHint: document.getElementById("modePopupHint"),
  thread: document.getElementById("thread"),
  messages: document.getElementById("messages"),
  historyList: document.getElementById("historyList"),
  historySearch: document.getElementById("historySearch"),
  newChatBtn: document.getElementById("newChatBtn"),
  topTitle: document.getElementById("topTitle"),
  serviceStatus: document.getElementById("serviceStatus"),
  statusUser: document.getElementById("statusUser"),
  qaCount: document.getElementById("qaCount"),
  toastRegion: document.getElementById("toastRegion"),
  scope: document.getElementById("scope"),
  scopeChangeNotice: document.getElementById("scopeChangeNotice"),
  scopeHint: document.getElementById("scopeHint"),
  token: document.getElementById("token"),
  reload: document.getElementById("reload"),
  qaPanelCount: document.getElementById("qaPanelCount"),
  qaList: document.getElementById("qaList"),
  triageList: document.getElementById("triageList"),
  triageReloadBtn: document.getElementById("triageReloadBtn"),
  triageStatusFilter: document.getElementById("triageStatusFilter"),
  triageSearch: document.getElementById("triageSearch"),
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
    signal: options.signal,
    headers: {
      ...headers(),
      ...(options.headers || {}),
    },
  });
  const payload = await readJsonResponse(res);
  if (!res.ok) {
    const error = new Error(payload.error || res.statusText);
    error.status = res.status;
    error.payload = payload;
    throw error;
  }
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
  els.accountMenu.classList.remove("open");
  closeScopePopup();
  closeModePopup();
}

function setActiveNav(view) {
  const activeView = view === "scope" || view === "qa" || view === "accounts" || view === "backup" ? "system" : view;
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.view === activeView);
  });
}

function isCurrentUserAdmin() {
  const role = String(state.user?.role || "").trim().toLowerCase();
  return state.user?.isAdmin === true || role === "admin" || role === "administrator" || role === "owner";
}

function setRoute(view) {
  let next = view === "scope" || view === "qa" || view === "system" || view === "triage" || view === "accounts" || view === "backup" ? view : "chat";
  if ((next === "system" || next === "scope" || next === "qa" || next === "accounts" || next === "backup") && !isCurrentUserAdmin()) next = "chat";
  state.route = next;
  setActiveNav(next);
  els.chatView.hidden = next !== "chat";
  els.scopePanel.hidden = next !== "scope";
  els.qaPanel.hidden = next !== "qa";
  els.systemPanel.hidden = next !== "system";
  els.triagePanel.hidden = next !== "triage";
  els.accountsPanel.hidden = next !== "accounts";
  els.backupPanel.hidden = next !== "backup";
  closeMenus();
  if (next === "scope") {
    els.topTitle.textContent = "知识范围";
  } else if (next === "qa") {
    els.topTitle.textContent = "QA 沉淀";
  } else if (next === "system") {
    els.topTitle.textContent = "系统设置";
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

async function navigateTo(view) {
  if (view === "scope") setRoute("scope");
  else setRoute(view);
  closeDrawer();
  if (view === "chat") {
    els.promptInput.focus();
  } else if (view === "scope") {
    els.scope.focus();
  } else if (view === "qa") {
    await loadPublicState();
    await loadTriageRecords();
  } else if (view === "triage") {
    await loadTriageRecords();
  } else if (view === "accounts") {
    await loadAccounts();
  } else if (view === "backup") {
    await loadBackupSettings();
  }
}

function setStatus(text, kind = "") {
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

function loadCcdLogoThinkingAnimations() {
  if (!ccdLogoThinkingPromise) {
    ccdLogoThinkingPromise = import("/assets/ccd-logo-thinking.js").then((module) => {
      const animations = module.i?.animations || module.a?.animations || module.animations;
      if (!animations?.thinking) throw new Error("Claude Code thinking animation is missing.");
      return animations;
    }).catch((error) => {
      ccdLogoThinkingPromise = null;
      throw error;
    });
  }
  return ccdLogoThinkingPromise;
}

function shuffleCcdLogoThinkingStates(states) {
  const pool = [...states];
  for (let index = pool.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [pool[index], pool[randomIndex]] = [pool[randomIndex], pool[index]];
  }
  return pool;
}

function refillCcdLogoThinkingQueue() {
  const pool = shuffleCcdLogoThinkingStates(CCD_LOGO_THINKING_STATES);
  if (pool[0] === lastCcdLogoThinkingState && pool.length > 1) {
    pool.push(pool.shift());
  }
  ccdLogoThinkingQueue = pool;
}

function pickCcdLogoThinkingState() {
  if (!ccdLogoThinkingQueue.length) refillCcdLogoThinkingQueue();
  const next = ccdLogoThinkingQueue.shift() || "thinking";
  lastCcdLogoThinkingState = next;
  return next;
}

function createCcdThinkingObject(extraClass = "") {
  const node = document.createElement("div");
  node.className = "ccd-thinking-object ccd-logo-thinking-object" + (extraClass ? " " + extraClass : "");
  node.setAttribute("aria-hidden", "true");
  const state = pickCcdLogoThinkingState();
  node.dataset.thinkingState = state;
  node.style.setProperty("--ccd-thinking-frames", "9");
  node.style.setProperty("--ccd-thinking-duration", "810ms");
  node.style.setProperty("--ccd-thinking-end", "-88.888889%");
  loadCcdLogoThinkingAnimations().then((animations) => {
    if (!node.isConnected) return;
    const animation = animations?.[state] || animations?.thinking;
    const frameCount = Number(animation.frameCount) || 9;
    const speed = Number(animation.speed) || 90;
    const frames = document.createElement("div");
    frames.className = "ccd-thinking-frames";
    frames.innerHTML = animation.svg;
    node.style.aspectRatio = String(animation.width || 100) + " / " + String(animation.height || 100);
    node.style.setProperty("--ccd-thinking-frames", String(frameCount));
    node.style.setProperty("--ccd-thinking-duration", String(frameCount * speed * CCD_THINKING_SPEED_MULTIPLIER) + "ms");
    node.style.setProperty("--ccd-thinking-end", "-" + String(((frameCount - 1) * 100 / frameCount).toFixed(6)) + "%");
    node.replaceChildren(frames);
  }).catch(() => {
    node.classList.add("is-unavailable");
  });
  return node;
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

  const scopes = visibleScopes();
  const previousScopeId = els.scope.value;
  if (!scopes.length) {
    els.scope.disabled = true;
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "暂无可访问范围";
    els.scope.appendChild(option);
    updateScopeHint();
    renderScopePopup();
    return;
  }

  els.scope.disabled = false;
  for (const scope of scopes) {
    const option = document.createElement("option");
    option.value = scope.id;
    option.textContent = scope.label || scope.id;
    els.scope.appendChild(option);
  }

  els.scope.value = scopes.some((scope) => scope.id === previousScopeId) ? previousScopeId : scopes[0].id;
  updateScopeHint();
  renderScopePopup();
}

function currentScope() {
  return state.settings?.scopes.find((item) => item.id === els.scope.value);
}

function folderIconSvg() {
  return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H10l2 2h5.5A2.5 2.5 0 0 1 20 9.5v8A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5v-10Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
}

function renderScopePopup() {
  if (!els.scopePopupList || !els.scopePopupLabel) return;
  const scopes = visibleScopes();
  const activeId = els.scope.value;
  els.scopePopupList.innerHTML = "";

  if (!scopes.length) {
    els.scopePopupLabel.textContent = "无可用范围";
    if (els.scopePopupHint) els.scopePopupHint.textContent = state.user ? "当前账号暂无可访问知识范围。" : "登录后显示可访问范围。";
    const empty = document.createElement("div");
    empty.className = "scope-popup-empty";
    empty.textContent = state.user ? "当前账号暂无可访问知识范围，请联系管理员。" : "请先登录 Creeperxco 账号。";
    els.scopePopupList.appendChild(empty);
    return;
  }

  const active = scopes.find((scope) => scope.id === activeId) || scopes[0];
  els.scopePopupLabel.textContent = active.label || active.id;
  if (els.scopePopupHint) els.scopePopupHint.textContent = active.description || active.path || "选择后用于后续提问。";

  for (const scope of scopes) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "scope-option";
    button.classList.toggle("active", scope.id === activeId);
    button.setAttribute("aria-pressed", scope.id === activeId ? "true" : "false");
    button.innerHTML = '<span class="scope-option-icon">' + folderIconSvg() + '</span><span><strong></strong><small></small></span>';
    button.querySelector("strong").textContent = scope.label || scope.id;
    button.querySelector("small").textContent = scope.description || scope.path || scope.id;
    button.addEventListener("click", () => handleScopeSelect(scope.id));
    els.scopePopupList.appendChild(button);
  }
}

function closeScopePopup() {
  if (!els.scopePopup || !els.scopePopupBtn) return;
  els.scopePopup.hidden = true;
  els.scopePopupBtn.setAttribute("aria-expanded", "false");
}

function toggleScopePopup(event) {
  event?.stopPropagation();
  if (!els.scopePopup || !els.scopePopupBtn) return;
  const willOpen = els.scopePopup.hidden;
  els.accountMenu.classList.remove("open");
  els.scopePopup.hidden = !willOpen;
  els.scopePopupBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
  if (willOpen) renderScopePopup();
}

function handleScopeSelect(scopeId) {
  if (!scopeId || els.scope.disabled) return;
  els.scope.value = scopeId;
  handleScopeChange();
  closeScopePopup();
}

function modeLabel(mode) {
  return mode === "triage" ? "Creepee" : "常规";
}

function closeModePopup() {
  if (!els.modePopup || !els.chatModeBtn) return;
  els.modePopup.hidden = true;
  els.chatModeBtn.setAttribute("aria-expanded", "false");
}

function renderModePopup() {
  if (!els.modePopupList || !els.chatModeLabel) return;
  const locked = state.threadLocked;
  els.chatModeLabel.textContent = modeLabel(state.currentThreadMode || state.selectedMode);
  els.chatModeBtn.classList.toggle("is-locked", locked);
  els.chatModeBtn.disabled = locked;
  if (els.modePopupHint) els.modePopupHint.textContent = locked ? "当前对话已锁定模式，新建对话后可切换。" : "只可在新对话发送前切换。";
  els.modePopupList.querySelectorAll("[data-mode-option]").forEach((button) => {
    const mode = button.dataset.modeOption === "triage" ? "triage" : "chat";
    const active = mode === state.selectedMode;
    button.classList.toggle("active", active);
    button.disabled = locked;
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });
}

function toggleModePopup(event) {
  event?.stopPropagation();
  if (!els.modePopup || !els.chatModeBtn || state.threadLocked) return;
  const willOpen = els.modePopup.hidden;
  els.accountMenu.classList.remove("open");
  closeScopePopup();
  els.modePopup.hidden = !willOpen;
  els.chatModeBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
  if (willOpen) renderModePopup();
}

function setSelectedMode(mode) {
  if (state.threadLocked) return;
  state.selectedMode = mode === "triage" ? "triage" : "chat";
  state.currentThreadMode = state.selectedMode;
  renderModePopup();
  updateSendState();
  closeModePopup();
}

function lockConversationMode(mode = state.selectedMode) {
  state.currentThreadMode = mode === "triage" ? "triage" : "chat";
  state.selectedMode = state.currentThreadMode;
  state.threadLocked = true;
  renderModePopup();
}

function consumePendingStoppedEdit(mode) {
  const edit = state.pendingStoppedEdit;
  state.pendingStoppedEdit = null;
  if (!edit || edit.mode !== mode || !edit.node?.isConnected) return null;
  return edit;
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
  const qaRecords = qaPanelRecords();
  els.qaCount.textContent = qaRecords.length + " 条";
  els.qaPanelCount.textContent = qaRecords.length + " 条";
  renderQaList(qaRecords);
}

function qaPanelRecords() {
  const legacy = (state.publicState?.qaRecords || []).map((record) => ({
    ...record,
    displayQuestion: record.question || "未命名问题",
    displayAnswer: record.answer || "",
    displayStatus: record.qaFile ? "旧 QA 文件" : "待沉淀",
    displayCreatedAt: record.createdAt || "",
  }));
  const qaTriage = (state.triageRecords || [])
    .filter((record) => record.sourceType === "qa")
    .map((record) => ({
      ...record,
      displayQuestion: record.qaMeta?.question || firstContentLine(record.content) || "未命名问题",
      displayAnswer: record.qaMeta?.answer || record.content || "",
      displayStatus: qaTriageStatus(record),
      displayCreatedAt: record.createdAt || "",
    }));
  return [...legacy, ...qaTriage].sort((a, b) => String(a.displayCreatedAt || "").localeCompare(String(b.displayCreatedAt || "")));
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
    item.querySelector("strong").textContent = record.displayQuestion || record.question || "未命名问题";
    item.querySelector("p").textContent = record.displayAnswer || record.answer || "";
    item.querySelector(".qa-meta").textContent = [
      record.scopeId || "scope",
      record.displayStatus || (record.qaFile ? "旧 QA 文件" : "待沉淀"),
      record.risk ? "风险：" + record.risk : "",
    ].filter(Boolean).join(" · ");
    els.qaList.appendChild(item);
  }
}

function firstContentLine(content) {
  return String(content || "").split("\\n").map((line) => line.replace(/^Q:\\s*/, "").trim()).find(Boolean) || "";
}

function qaTriageStatus(record) {
  if (record.status === "written") return "已写入 inbox";
  if (record.status === "pending_write") return "待管理员确认";
  if (record.status === "pending_promotion") return "待确认晋升";
  if (record.status === "promoted") return "已晋升";
  if (record.status === "rejected") return "已驳回";
  if (record.status === "withdrawn") return "已撤回";
  if (record.status === "deleted") return "已删除";
  return triageStatusLabel(record.status);
}

async function loadTriageRecords() {
  if (!state.user) {
    state.triageRecords = [];
    renderTriageList();
    renderPublicState();
    return;
  }
  const result = await api("/api/triage/records");
  state.triageRecords = result.records || [];
  renderTriageList();
  renderPublicState();
}

function renderTriageList() {
  if (!state.user) {
    els.triageList.innerHTML = '<div class="qa-empty">请先登录 Creeperxco 账号。</div>';
    return;
  }
  const records = filteredTriageRecords();
  if (!state.triageRecords.length) {
    els.triageList.innerHTML = '<div class="qa-empty">暂无 triage 记录。</div>';
    return;
  }
  if (!records.length) {
    els.triageList.innerHTML = '<div class="qa-empty">当前筛选条件下暂无记录。</div>';
    return;
  }
  els.triageList.innerHTML = "";
  for (const record of records) {
    const item = document.createElement("article");
    item.className = "triage-item";
    item.dataset.recordId = record.id;
    item.innerHTML = '<div class="triage-head"><div><strong></strong><span></span></div><b></b></div><p class="triage-content"></p><div class="triage-meta"></div><div class="triage-promote"><input class="triage-target" placeholder="正式文档路径，如 制度/某文档.md"><button class="bridge-full-btn secondary compact-action promote-triage" type="button">申请晋升</button></div><div class="triage-actions"></div>';
    item.querySelector("strong").textContent = record.tag || "#未分类";
    item.querySelector(".triage-head span").textContent = [record.userName || record.userId || "用户", record.scopeId || "scope"].join(" · ");
    item.querySelector(".triage-head b").textContent = triageStatusLabel(record.status);
    item.querySelector("p").textContent = record.content || "";
    item.querySelector(".triage-meta").textContent = [
      record.sourceType === "qa" ? "QA 来源" : "",
      record.maturity || "raw",
      record.inboxFile ? "已写入 inbox" : "",
      record.promotionTarget ? "晋升：" + record.promotionTarget : "",
      record.promotionFile ? "已晋升" : "",
    ].filter(Boolean).join(" · ");

    const actions = item.querySelector(".triage-actions");
    if (canEditTriage(record)) {
      const edit = document.createElement("button");
      edit.className = "bridge-full-btn secondary compact-action triage-edit";
      edit.type = "button";
      edit.textContent = "编辑";
      edit.addEventListener("click", () => startTriageInlineEdit(record.id, item));
      actions.appendChild(edit);
    }
    if (isCurrentUserAdmin() && (record.status === "pending_write" || record.status === "pending_promotion")) {
      const confirm = document.createElement("button");
      confirm.className = "bridge-full-btn compact-action";
      confirm.type = "button";
      confirm.textContent = record.status === "pending_write" ? "确认写入" : "确认晋升";
      confirm.addEventListener("click", () => confirmTriage(record.id, confirm));
      actions.appendChild(confirm);

      const reject = document.createElement("button");
      reject.className = "bridge-full-btn secondary compact-action triage-reject";
      reject.type = "button";
      reject.textContent = "驳回";
      reject.addEventListener("click", () => rejectTriage(record.id, reject));
      actions.appendChild(reject);
    }
    if (canWithdrawTriage(record)) {
      const withdraw = document.createElement("button");
      withdraw.className = "bridge-full-btn secondary compact-action triage-withdraw";
      withdraw.type = "button";
      withdraw.textContent = "撤回";
      withdraw.addEventListener("click", () => withdrawTriage(record.id, withdraw));
      actions.appendChild(withdraw);
    }
    if (isCurrentUserAdmin() && record.status !== "deleted") {
      const remove = document.createElement("button");
      remove.className = "bridge-full-btn secondary compact-action triage-delete";
      remove.type = "button";
      remove.textContent = "删除";
      remove.addEventListener("click", () => deleteTriage(record.id, remove));
      actions.appendChild(remove);
    }

    const promote = item.querySelector(".promote-triage");
    const target = item.querySelector(".triage-target");
    const canPromote = record.status === "written" && canPromoteTriage(record);
    promote.disabled = !canPromote;
    target.disabled = !canPromote;
    item.querySelector(".triage-promote").hidden = record.status !== "written";
    promote.textContent = isCurrentUserAdmin() ? "直接晋升" : "申请晋升";
    promote.addEventListener("click", () => promoteTriage(record.id, target.value, promote));
    els.triageList.appendChild(item);
  }
}

function filteredTriageRecords() {
  const status = els.triageStatusFilter?.value || "active";
  const query = String(els.triageSearch?.value || "").trim().toLowerCase();
  const active = new Set(["pending_write", "written", "pending_promotion"]);
  return state.triageRecords.filter((record) => {
    const statusOk = status === "all" ? true : status === "active" ? active.has(record.status) : record.status === status;
    if (!statusOk) return false;
    if (!query) return true;
    const haystack = [
      record.content,
      record.usage,
      record.source,
      record.tag,
      record.maturity,
      record.scopeId,
      record.userName,
      record.promotionTarget,
    ].filter(Boolean).join("\\n").toLowerCase();
    return haystack.includes(query);
  });
}

function isOwnTriage(record) {
  return state.user && record.userId === state.user.id;
}

function canEditTriage(record) {
  if (record.status === "promoted" || record.status === "deleted") return false;
  return isCurrentUserAdmin() || isOwnTriage(record);
}

function canWithdrawTriage(record) {
  if (record.status !== "pending_write" && record.status !== "pending_promotion") return false;
  return isCurrentUserAdmin() || isOwnTriage(record);
}

function canPromoteTriage(record) {
  return isCurrentUserAdmin() || isOwnTriage(record);
}

function triageStatusLabel(status) {
  if (status === "pending_write") return "待确认写入";
  if (status === "written") return "已写入";
  if (status === "pending_promotion") return "待确认晋升";
  if (status === "promoted") return "已晋升";
  if (status === "rejected") return "已驳回";
  if (status === "withdrawn") return "已撤回";
  if (status === "deleted") return "已删除";
  return "未知";
}

function updateScopeHint() {
  const scope = currentScope();
  if (!scope) {
    els.scopeHint.textContent = state.user ? "当前账号暂无可访问知识范围，请联系管理员。" : "登录后按账号权限显示可访问范围。";
    if (els.scopeChangeNotice) els.scopeChangeNotice.textContent = "当前没有可切换范围。";
    if (els.scopePopupLabel) els.scopePopupLabel.textContent = "知识范围";
    if (els.scopePopupHint) els.scopePopupHint.textContent = state.user ? "当前账号暂无可访问知识范围。" : "登录后显示可访问范围。";
    if (state.route === "chat") els.topTitle.textContent = "Creepee";
    updateSendState();
    return;
  }
  els.scopeHint.textContent = scope.description || scope.path || "";
  if (els.scopeChangeNotice) els.scopeChangeNotice.textContent = "当前范围：" + (scope.label || scope.id);
  if (els.scopePopupLabel) els.scopePopupLabel.textContent = scope.label || scope.id;
  if (els.scopePopupHint) els.scopePopupHint.textContent = scope.description || scope.path || "选择后用于后续提问。";
  if (state.route === "chat") els.topTitle.textContent = "Creepee";
}

function handleScopeChange() {
  updateScopeHint();
  renderScopePopup();
  const scope = currentScope();
  if (!scope) return;
  const label = scope.label || scope.id;
  if (els.scopeChangeNotice) els.scopeChangeNotice.textContent = "已切换到：" + label;
  showToast("已切换知识范围：" + label, "success");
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
  if (!isCurrentUserAdmin() && (state.route === "system" || state.route === "scope" || state.route === "qa" || state.route === "accounts" || state.route === "backup")) setRoute("chat");
}

function setUserText(name, detail) {
  const avatarText = name === "未登录" ? "你" : userAvatarInitial(name);
  els.userName.textContent = name;
  els.userTrust.textContent = detail;
  els.accountName.textContent = name;
  els.accountTrust.textContent = detail;
  els.sidebarAvatar.textContent = avatarText;
  els.accountAvatar.textContent = avatarText;
}

function currentUserAvatarText() {
  if (!state.user) return "你";
  const name = state.user.displayName || state.user.loginName || state.user.id || "你";
  return userAvatarInitial(name);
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

function sendIconSvg() {
  return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

function stopIconSvg() {
  return '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/></svg>';
}

function copyIconSvg() {
  return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="9" y="9" width="10" height="10" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M5 15H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
}

function ratingIconSvg() {
  return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m12 3 2.8 5.68 6.27.91-4.54 4.42 1.07 6.24L12 17.3l-5.6 2.95 1.07-6.24-4.54-4.42 6.27-.91L12 3Z" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/></svg>';
}

function qaIconSvg() {
  return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 3h8l4 4v14H4V3h4Zm8 0v5h5M8 13h8M8 17h5" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

function editIconSvg() {
  return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m14.5 5.5 4 4M4 20h4.5L19 9.5a2.8 2.8 0 0 0-4-4L4.5 16 4 20Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

function setSendButtonMode(isStopping) {
  els.sendBtn.classList.toggle("is-stop", isStopping);
  els.sendBtn.setAttribute("aria-label", isStopping ? "停止生成" : "发送");
  els.sendBtn.title = isStopping ? "停止生成" : "发送";
  els.sendBtn.innerHTML = isStopping ? stopIconSvg() : sendIconSvg();
}

function isAbortError(error) {
  return error?.name === "AbortError" || /abort|aborted/i.test(String(error?.message || ""));
}

function abortPendingChat() {
  pendingChatAbortController?.abort();
}

function updateSendState() {
  const isSending = Boolean(pendingChatAbortController);
  setSendButtonMode(isSending);
  renderModePopup();
  if (isSending) {
    els.sendBtn.disabled = false;
    els.promptInput.placeholder = "正在生成回答...";
    els.composerNote.textContent = "点击停止键可中止当前" + (state.currentThreadMode === "triage" ? "分诊" : "回答") + "。";
    return;
  }
  const hasText = els.promptInput.value.trim().length > 0;
  const hasScope = Boolean(els.scope.value) && !els.scope.disabled;
  els.sendBtn.disabled = !state.user || !hasText || !hasScope;
  els.promptInput.placeholder = state.user
    ? (state.selectedMode === "triage" ? "把需要沉淀的事实、流程或客户问答发给 Creepee..." : "开始和Creepee聊聊吧")
    : "请先登录 Creeperxco 账号";
  if (!state.user) {
    els.composerNote.textContent = "请先登录 Creeperxco 账号。";
  } else if (!hasScope) {
    els.composerNote.textContent = "当前账号暂无可访问知识范围，请联系管理员分配权限。";
  } else if (state.selectedMode === "triage") {
    els.composerNote.textContent = "Creepee 模式会按当前知识范围分诊，不显示评分和写入 QA。";
  } else {
    els.composerNote.textContent = "输入问题后按回车发送。";
  }
}

function resizeComposer() {
  els.promptInput.style.height = "auto";
  els.promptInput.style.height = Math.min(els.promptInput.scrollHeight, 210) + "px";
}

function emptyStateHtml() {
  return '<div class="empty-state" id="emptyState"><div class="welcome"><div class="welcome-mark"><img class="welcome-logo" src="/assets/bridge-logo.png" alt=""></div><h1>今天查询哪个知识库？</h1><p>选择范围后提问。Creepee会检索当前 Obsidian 片段后回答，并列出依据文件。</p><div class="prompt-grid"><button class="prompt-card" data-prompt="请概括当前知识范围里最重要的制度要点，并列出依据文件。" type="button"><strong>概括知识库要点</strong><span>从选定范围检索并总结关键信息。</span></button><button class="prompt-card" data-prompt="请根据知识库回答这个问题，并在最后列出依据文件。" type="button"><strong>带依据问答</strong><span>要求回答末尾显示实际使用来源。</span></button><button class="prompt-card" data-prompt="请检查知识库中是否有相关内容，不足请说明缺口。" type="button"><strong>核查资料缺口</strong><span>找不到依据时直接说明需要补充什么。</span></button><button class="prompt-card" data-prompt="请把这个复杂问题拆成判断步骤、风险点和处理建议。" type="button"><strong>拆解复杂问题</strong><span>适合整理成可复用的处理口径。</span></button></div></div></div>';
}

function newThreadId() {
  if (globalThis.crypto?.randomUUID) return "thread_" + globalThis.crypto.randomUUID();
  return "thread_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
}

function clearThread() {
  state.currentThreadId = newThreadId();
  state.threadLocked = false;
  state.currentThreadMode = state.selectedMode;
  state.pendingStoppedEdit = null;
  els.thread.innerHTML = emptyStateHtml();
  els.chatView.classList.add("is-empty");
  els.topTitle.textContent = "新问答";
  bindPromptCards();
  renderModePopup();
  updateSendState();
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

function assistantAvatarHtml(options = {}) {
  return '<div class="message-avatar"><img class="message-logo" src="/assets/bridge-logo.png" alt=""></div>';
}
function addMessage(role, text, type = role, options = {}) {
  removeEmptyState();
  const node = document.createElement("article");
  node.className = "message " + type;
  if (options.mode) node.dataset.mode = options.mode === "triage" ? "triage" : "chat";
  if (type === "user") {
    node.innerHTML = '<div class="message-body"><div class="bubble"><div class="bridge-text"></div></div><div class="message-tools"><button class="tool-btn" type="button" aria-label="复制消息" title="复制消息">' + copyIconSvg() + '</button></div></div><div class="message-avatar">' + currentUserAvatarText() + '</div>';
  } else {
    node.innerHTML = assistantAvatarHtml(options) + '<div class="message-body"><div class="bubble"><div class="bridge-text"></div></div><div class="message-tools"><button class="tool-btn" type="button" aria-label="复制消息" title="复制消息">' + copyIconSvg() + '</button></div></div>';
  }
  node.querySelector(".bridge-text").textContent = text;
  els.thread.appendChild(node);
  bindCopyButtons(node);
  scrollMessagesToBottom();
  return node;
}

function removeStoppedAssistant(node) {
  if (node?.isConnected) node.remove();
}

function reuseStoppedUserMessage(node, text) {
  removeEmptyState();
  node.querySelector(".bridge-text").textContent = text;
  delete node.dataset.stopped;
  node.querySelector(".message-edit-btn")?.remove();
  scrollMessagesToBottom();
  return node;
}

function createUserMessageForRequest(question, edit, mode) {
  if (edit?.node?.isConnected && edit.mode === mode) {
    removeStoppedAssistant(edit.assistantNode);
    return reuseStoppedUserMessage(edit.node, question);
  }
  return addMessage("user", question, "user");
}

function findStoppedAssistantForUser(node) {
  let next = node?.nextElementSibling || null;
  while (next && !next.matches(".message.user")) {
    if (next.matches(".message.assistant, .message.error")) return next;
    next = next.nextElementSibling;
  }
  return null;
}

function fillStoppedMessageForEdit(node, assistantNode, text, mode) {
  setRoute("chat");
  if (!state.threadLocked) setSelectedMode(mode);
  state.pendingStoppedEdit = { node, assistantNode, mode };
  els.promptInput.value = text;
  resizeComposer();
  updateSendState();
  els.promptInput.focus();
}

function markStoppedUserMessageEditable(node, text, mode = "chat", assistantNode = null) {
  if (!node) return;
  node.dataset.stopped = "true";
  let tools = node.querySelector(".message-tools");
  if (!tools) {
    tools = document.createElement("div");
    tools.className = "message-tools";
    (node.querySelector(".message-body") || node).appendChild(tools);
  }
  if (tools.querySelector(".message-edit-btn")) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "tool-btn message-edit-btn";
  button.setAttribute("aria-label", "编辑并重新发送");
  button.title = "编辑并重新发送";
  button.dataset.editText = text;
  button.dataset.editMode = mode;
  button._assistantNode = assistantNode;
  button.innerHTML = editIconSvg();
  tools.appendChild(button);
}

function handleStoppedEditClick(event) {
  const button = event.target.closest(".message-edit-btn");
  if (!button || !els.thread.contains(button)) return;
  event.preventDefault();
  const node = button.closest(".message.user");
  if (!node) return;
  const assistantNode = button._assistantNode?.isConnected ? button._assistantNode : findStoppedAssistantForUser(node);
  const text = button.dataset.editText || node.querySelector(".bridge-text")?.textContent || "";
  const mode = button.dataset.editMode === "triage" ? "triage" : "chat";
  fillStoppedMessageForEdit(node, assistantNode, text, mode);
}

function ktThinkingStepsHtml() {
  return '<div class="kt-thinking-steps" aria-label="Creepee 分诊分析"><div class="kt-thinking-title">Creepee 正在分析本条内容</div><p>等待实际检查摘要...</p></div>';
}

function updateKtThinkingSteps(node, step) {
  if (!node || node.dataset.mode !== "triage" || !step) return;
  const bubble = node.querySelector(".bubble");
  if (!bubble) return;
  let steps = bubble.querySelector(".kt-thinking-steps");
  if (!steps) {
    steps = document.createElement("div");
    steps.className = "kt-thinking-steps";
    steps.setAttribute("aria-label", "Creepee 分诊分析");
    steps.innerHTML = '<div class="kt-thinking-title">Creepee 正在分析本条内容</div>';
    bubble.appendChild(steps);
  }
  steps.querySelector("p")?.remove();
  let list = steps.querySelector("ol");
  if (!list) {
    list = document.createElement("ol");
    steps.appendChild(list);
  }
  const key = String(step.key || step.label || list.children.length);
  let item = list.querySelector('[data-step-key="' + CSS.escape(key) + '"]');
  if (!item) {
    item = document.createElement("li");
    item.dataset.stepKey = key;
    item.innerHTML = '<strong></strong><span></span>';
    list.appendChild(item);
  }
  item.querySelector("strong").textContent = step.label || "检查中";
  item.querySelector("span").textContent = step.detail || "";
  scrollMessagesToBottom();
}

function completeKtThinkingSteps(node) {
  if (node?.dataset.mode !== "triage") return;
  const steps = node.querySelector(".kt-thinking-steps");
  if (!steps) return;
  steps.dataset.status = "complete";
  const title = steps.querySelector(".kt-thinking-title");
  if (title) title.textContent = "Creepee 已完成 KT 流程";
}

function createTypingMessage(options = {}) {
  const node = addMessage("assistant", "", "assistant", options);
  const verb = pickClaudeThinkingVerb();
  node.dataset.thoughtStartedAt = String(Date.now());
  node.dataset.thinkingVerb = verb;
  node.querySelector(".bubble").innerHTML = '<div class="thinking-line" aria-label="Claude Code 正在思考"><span class="thinking-object-slot"></span><span class="thinking-word">Drizzling…</span><span class="typing" aria-hidden="true"><i></i><i></i><i></i></span></div>' + (options.mode === "triage" ? ktThinkingStepsHtml() : "");
  node.querySelector(".thinking-object-slot").appendChild(createCcdThinkingObject());
  node.querySelector(".thinking-word").textContent = verb + "…";
  return node;
}

function setAssistantText(node, text) {
  const bubble = node.querySelector(".bubble");
  let body = bubble.querySelector(".bridge-text");
  if (!body) {
    bubble.querySelector(".thinking-line")?.remove();
    if (node.dataset.mode === "triage") completeKtThinkingSteps(node);
    else bubble.querySelector(".kt-thinking-steps")?.remove();
    body = document.createElement("div");
    body.className = "bridge-text";
    bubble.appendChild(body);
  }
  body.textContent = text;
}

function setAssistantFailure(node, text) {
  if (!node) return;
  node.classList.remove("assistant", "thinking");
  node.classList.add("error");
  setThoughtMeta(node, Date.now() - Number(node.dataset.thoughtStartedAt || Date.now()));
  setAssistantText(node, text || "请求失败");
  setStatus("失败", "error");
}

function extractCitedSources(text, sources = []) {
  const answer = String(text || "");
  const seen = new Set();
  return (sources || [])
    .map((source) => String(source || "").trim())
    .filter(Boolean)
    .filter((source) => {
      if (seen.has(source)) return false;
      seen.add(source);
      const fileName = source.split("/").pop();
      return answer.includes(source) || (fileName && answer.includes(fileName));
    });
}

function renderSources(messageNode, sources, answerText = "") {
  const bubble = messageNode.querySelector(".bubble");
  const src = bubble.querySelector(".sources-box") || bubble.appendChild(document.createElement("div"));
  const cited = extractCitedSources(answerText, sources);
  if (!cited.length) {
    src.remove();
    return;
  }
  src.className = "sources-box";
  src.textContent = "来源：" + cited.join("；");
}

function setRatingPreview(box, value) {
  [...box.querySelectorAll("button")].forEach((item, idx) => item.classList.toggle("preview", idx < value));
}

function addRating(node, message, options = {}) {
  const bubble = node.querySelector(".bubble");
  bubble.querySelector(".rating-row")?.remove();
  const box = document.createElement("div");
  box.className = "rating-row";
  box.hidden = options.hidden === true;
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
  return box;
}

function renderQaSuggestion(messageNode, message, suggestion, options = {}) {
  const bubble = messageNode.querySelector(".bubble") || messageNode;
  bubble.querySelector(".qa-confirm")?.remove();
  if (message?.qaDismissed === true || suggestion?.dismissed === true) return;
  if (!suggestion?.canConfirm) return;

  const box = document.createElement("div");
  box.className = "qa-confirm";
  box.hidden = options.hidden === true;
  box.innerHTML = '<div><strong>检测到知识库空白，是否将本 Q&A 写入知识库？</strong><span>确认后会进入 Knowledge Triage，按当前知识范围完成预检、确认和入 inbox。</span></div><div class="qa-confirm-actions"><button class="qa-confirm-yes" type="button">进入 KT</button><button class="qa-confirm-no" type="button">暂不写入</button></div>';
  const note = box.querySelector("span");
  box.querySelector(".qa-confirm-yes").addEventListener("click", async () => {
    const button = box.querySelector(".qa-confirm-yes");
    button.disabled = true;
    note.textContent = "正在进行重复和冲突预检...";
    try {
      const result = await api("/api/qa/confirm", {
        method: "POST",
        body: JSON.stringify({ messageId: message.id, force: button.dataset.forceWrite === "true" }),
      });
      Object.assign(message, result.message || {});
      const status = result.triageRecord?.status;
      note.textContent = status === "written" ? "已写入当前范围 inbox。" : "已进入 KT，等待管理员确认。";
      box.classList.add("is-done");
      button.hidden = true;
      box.querySelector(".qa-confirm-no").hidden = true;
      await loadHistory();
      await loadPublicState();
      await loadTriageRecords();
    } catch (error) {
      if (button.dataset.forceWrite !== "true" && (error.status === 409 || /拦截/.test(error.message))) {
        button.dataset.forceWrite = "true";
        button.textContent = "强制写入";
        note.textContent = error.message + "。可强制写入，或暂不写入。";
        box.querySelector(".qa-confirm-no").hidden = false;
        button.disabled = false;
        return;
      }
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
  return box;
}

function ktDraftProcessItems(draft) {
  return [
    ["意图判断", draft.process?.intent],
    ["范围检查", draft.process?.scopeCheck],
    ["依据检查", draft.process?.evidenceCheck],
    ["重复冲突", draft.process?.duplicateCheck],
    ["风险提示", draft.process?.riskCheck],
    ["写入路径", draft.process?.writePath],
  ].filter(([, text]) => String(text || "").trim());
}

function renderKtDraftPanel(messageNode, result, originalQuestion) {
  const bubble = messageNode.querySelector(".bubble") || messageNode;
  bubble.querySelector(".kt-draft-panel")?.remove();
  const draft = result?.draft || result?.decision || result?.message?.triageDraft;
  if (!draft) return null;

  const panel = document.createElement("div");
  panel.className = "kt-draft-panel";
  const original = draft.originalContent || originalQuestion || "";
  const optimized = draft.optimizedContent || draft.content || "";
  const processItems = ktDraftProcessItems(draft);
  panel.innerHTML = '<div class="kt-draft-section kt-draft-process"><strong>实际检查摘要</strong><ul></ul></div><div class="kt-draft-versions"><div><strong>优化后表述</strong><p class="kt-draft-optimized"></p></div><div><strong>原始表述</strong><p class="kt-draft-original"></p></div></div><div class="kt-draft-choice-actions"><button class="kt-record-optimized" type="button">记录优化后表述</button><button class="kt-record-original" type="button">记录原表述</button><button class="kt-feedback-toggle" type="button">输入意见</button></div><form class="kt-feedback-form" hidden><textarea rows="3" placeholder="写下修改意见，Creepee 会重新优化和分诊。"></textarea><div><button class="kt-feedback-submit" type="submit">重新优化</button><button class="kt-feedback-cancel" type="button">取消</button></div></form><div class="kt-draft-note" aria-live="polite"></div>';
  const list = panel.querySelector(".kt-draft-process ul");
  if (processItems.length) {
    for (const [label, text] of processItems) {
      const item = document.createElement("li");
      item.innerHTML = '<b></b><span></span>';
      item.querySelector("b").textContent = label;
      item.querySelector("span").textContent = text;
      list.appendChild(item);
    }
  } else {
    const item = document.createElement("li");
    item.textContent = draft.shouldWrite ? "已完成本条内容分析，等待选择记录版本。" : "当前信息不足，建议先补充上下文。";
    list.appendChild(item);
  }
  panel.querySelector(".kt-draft-optimized").textContent = optimized || "未生成优化表述。";
  panel.querySelector(".kt-draft-original").textContent = original || "未保留原始表述。";
  const note = panel.querySelector(".kt-draft-note");

  function collapseKtDraftPanelAfterWrite(panel, status) {
    panel.classList.add("is-done");
    panel.innerHTML = '<div class="kt-write-success"><strong></strong><span></span></div>';
    panel.querySelector("strong").textContent = status;
    panel.querySelector("span").textContent = "已按本次选择提交。";
  }

  const submitChoice = async (choice, button) => {
    const content = choice === "original" ? draft.originalContent : (draft.optimizedContent || draft.content);
    if (!content || !String(content).trim()) {
      note.textContent = "没有可记录的表述。";
      return;
    }
    [...panel.querySelectorAll("button, textarea")].forEach((item) => item.disabled = true);
    const old = button.textContent;
    button.textContent = "写入中";
    try {
      const response = await api("/api/triage/propose", {
        method: "POST",
        body: JSON.stringify({
          scopeId: els.scope.value,
          content,
          usage: draft.usage,
          source: draft.source,
          tag: draft.tag,
          maturity: draft.maturity,
          originalContent: draft.originalContent || originalQuestion || "",
          optimizedContent: draft.optimizedContent || draft.content || "",
          triageChoice: choice,
          triageDraft: draft,
          process: draft.process || {},
          sourceType: "triage_chat",
          sourceMessageId: result.message?.id,
        }),
      });
      const status = response.record?.status === "written" ? "已写入 inbox" : "已进入管理员确认队列";
      collapseKtDraftPanelAfterWrite(panel, status);
      showToast(status, "success");
      await loadTriageRecords();
      await loadHistory();
    } catch (error) {
      note.textContent = error.message;
      [...panel.querySelectorAll("button, textarea")].forEach((item) => item.disabled = false);
      button.textContent = old;
    }
  };

  panel.querySelector(".kt-record-optimized").addEventListener("click", (event) => submitChoice("optimized", event.currentTarget));
  panel.querySelector(".kt-record-original").addEventListener("click", (event) => submitChoice("original", event.currentTarget));
  panel.querySelector(".kt-feedback-toggle").addEventListener("click", () => {
    panel.querySelector(".kt-feedback-form").hidden = false;
    panel.querySelector(".kt-feedback-form textarea").focus();
  });
  panel.querySelector(".kt-feedback-cancel").addEventListener("click", () => {
    panel.querySelector(".kt-feedback-form").hidden = true;
  });
  panel.querySelector(".kt-feedback-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const feedback = panel.querySelector(".kt-feedback-form textarea").value.trim();
    if (!feedback) {
      note.textContent = "请先输入修改意见。";
      return;
    }
    const button = panel.querySelector(".kt-feedback-submit");
    button.disabled = true;
    note.textContent = "正在按意见重新分析...";
    const feedbackText = [
      "请根据我的意见重新优化并分诊这条 KT 内容。",
      "",
      "原始表述：",
      originalQuestion || draft.originalContent || "",
      "",
      "上一版优化表述：",
      draft.optimizedContent || draft.content || "",
      "",
      "我的意见：",
      feedback,
    ].join("\\n");
    try {
      const next = await runTriageAgentRequest(feedbackText, { signal: null, assistant: messageNode });
      const finalMessage = next.message || result.message || {};
      setAssistantText(messageNode, finalMessage.answer || next.reply || "已重新优化，请确认记录版本。");
      renderKtDraftPanel(messageNode, next, originalQuestion || draft.originalContent || "");
      renderSources(messageNode, finalMessage.sources || next.sources || [], finalMessage.answer || next.reply || "");
      if (finalMessage.id) state.messages = [finalMessage, ...state.messages.filter((item) => item.id !== finalMessage.id)].slice(0, 50);
      await loadHistory();
    } catch (error) {
      note.textContent = error.message;
      button.disabled = false;
    }
  });
  bubble.appendChild(panel);
  return panel;
}

function toggleRatingPanel(messageNode, message) {
  const bubble = messageNode.querySelector(".bubble");
  if (!bubble) return;
  let panel = bubble.querySelector(".rating-row");
  if (!panel) panel = addRating(messageNode, message, { hidden: true });
  panel.hidden = !panel.hidden;
}

function toggleQaPanel(messageNode, message) {
  const bubble = messageNode.querySelector(".bubble");
  if (!bubble) return;
  let panel = bubble.querySelector(".qa-confirm");
  if (!panel) panel = renderQaSuggestion(messageNode, message, message.qaSuggestion, { hidden: true });
  if (panel) panel.hidden = !panel.hidden;
}

function addToolButton(tools, className, label, icon, onClick) {
  if (tools.querySelector("." + className)) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "tool-btn " + className;
  button.setAttribute("aria-label", label);
  button.title = label;
  button.innerHTML = icon;
  button.addEventListener("click", onClick);
  tools.appendChild(button);
}

function attachAssistantActions(messageNode, message, options = {}) {
  if (!messageNode || !message) return;
  const tools = messageNode.querySelector(".message-tools");
  if (!tools) return;
  if (options.skipKnowledgeTools === true || message.mode === "triage") return;
  addRating(messageNode, message, { hidden: true });
  renderQaSuggestion(messageNode, message, message.qaSuggestion, { hidden: true });
  addToolButton(tools, "rating-toggle-btn", "评分", ratingIconSvg(), () => toggleRatingPanel(messageNode, message));
  if (message.qaSuggestion?.canConfirm && message.qaDismissed !== true && message.qaSuggestion?.dismissed !== true) {
    addToolButton(tools, "qa-toggle-btn", "写入 QA", qaIconSvg(), () => toggleQaPanel(messageNode, message));
  }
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

async function ask(question, options = {}) {
  if (!state.user) throw new Error("请先登录 Creeperxco 账号。");
  const signal = options.signal;
  const edit = options.edit?.mode === "chat" ? options.edit : null;
  state.currentThreadId = state.currentThreadId || newThreadId();
  const userMessage = createUserMessageForRequest(question, edit, "chat");
  if (!edit) upsertLocalHistoryThread({ title: question });
  else updateLocalHistoryThreadTitle(state.currentThreadId, question);
  const assistant = createTypingMessage({ mode: "chat" });
  let buffer = "";
  let finalMessage = null;
  let streamError = null;
  let hasDelta = false;
  const stopThinking = startThinkingMicrocopy(assistant);

  try {
    const res = await fetch("/api/ask/stream", {
      method: "POST",
      headers: headers(),
      signal: signal,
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
        if (event === "retrieval") renderSources(assistant, data.sources || [], assistant.querySelector("\\.bridge-text")?.textContent || "");
        if (event === "message") finalMessage = data;
        if (event === "error") streamError = new Error(data.error || "请求失败");
      });
      scrollMessagesToBottom();
    }

    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    if (streamError) throw streamError;
    if (finalMessage) {
      state.currentThreadId = finalMessage.threadId || state.currentThreadId;
      removeLocalHistoryThread(finalMessage.threadId || state.currentThreadId);
      setThoughtMeta(assistant, finalMessage.elapsedMs);
      setAssistantText(assistant, finalMessage.answer);
      renderSources(assistant, finalMessage.sources || [], finalMessage.answer || "");
      attachAssistantActions(assistant, finalMessage);
      state.messages = [finalMessage, ...state.messages.filter((item) => item.id !== finalMessage.id)].slice(0, 50);
      await loadHistory();
      await loadPublicState();
    } else if (!assistant.querySelector(".bridge-text")?.textContent.trim()) {
      setThoughtMeta(assistant, Date.now() - Number(assistant.dataset.thoughtStartedAt || Date.now()));
      setAssistantText(assistant, "没有收到回答。");
    }
    updateScopeHint();
    setStatus("就绪", "status");
  } catch (error) {
    if (isAbortError(error) || signal?.aborted) {
      setThoughtMeta(assistant, Date.now() - Number(assistant.dataset.thoughtStartedAt || Date.now()));
      setAssistantText(assistant, "已停止。");
      markStoppedUserMessageEditable(userMessage, question, "chat", assistant);
      setStatus("已停止", "status");
      return;
    }
    setAssistantFailure(assistant, error.message || "请求失败");
    return;
  } finally {
    stopThinking();
  }
}

async function runTriageAgentRequest(question, { signal, assistant } = {}) {
  let buffer = "";
  let result = null;
  let finalMessage = null;
  let streamError = null;
  let sawProvider = false;

  const res = await fetch("/api/triage/agent/stream", {
    method: "POST",
    headers: headers(),
    signal: signal,
    body: JSON.stringify({ scopeId: els.scope.value, message: question, threadId: state.currentThreadId }),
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
      if (event === "triage_step") updateKtThinkingSteps(assistant, data);
      if (event === "provider_event" && assistant && !sawProvider) {
        sawProvider = true;
        updateKtThinkingSteps(assistant, {
          key: "provider",
          label: data.title || "Creepee 正在生成分诊",
          detail: data.detail || "正在输出优化表述、记录建议和检查摘要。",
        });
      }
      if (event === "triage_draft") result = data;
      if (event === "message") finalMessage = data;
      if (event === "error") streamError = new Error(data.error || "请求失败");
    });
  }

  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  if (streamError) throw streamError;
  if (!result) throw new Error("没有收到 KT 分诊结果。");
  return { ...result, message: finalMessage || result.message };
}

async function askTriage(question, options = {}) {
  if (!state.user) throw new Error("请先登录 Creeperxco 账号。");
  const signal = options.signal;
  const edit = options.edit?.mode === "triage" ? options.edit : null;
  state.currentThreadId = state.currentThreadId || newThreadId();
  const userMessage = createUserMessageForRequest(question, edit, "triage");
  if (!edit) upsertLocalHistoryThread({ title: question, mode: "triage" });
  else updateLocalHistoryThreadTitle(state.currentThreadId, question);
  const assistant = createTypingMessage({ mode: "triage" });
  const stopThinking = startThinkingMicrocopy(assistant);

  try {
    const result = await runTriageAgentRequest(question, { signal, assistant });
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    const finalMessage = result.message || {
      id: "triage_client_" + Date.now(),
      threadId: state.currentThreadId,
      mode: "triage",
      question,
      answer: result.reply || "已完成分诊。",
      sources: result.sources || [],
      elapsedMs: Date.now() - Number(assistant.dataset.thoughtStartedAt || Date.now()),
    };
    state.currentThreadId = finalMessage.threadId || state.currentThreadId;
    removeLocalHistoryThread(finalMessage.threadId || state.currentThreadId);
    setThoughtMeta(assistant, finalMessage.elapsedMs);
    setAssistantText(assistant, finalMessage.answer || result.reply || "已完成分诊。");
    renderKtDraftPanel(assistant, result, question);
    renderSources(assistant, finalMessage.sources || result.sources || [], finalMessage.answer || result.reply || "");
    attachAssistantActions(assistant, finalMessage, { skipKnowledgeTools: true });
    state.messages = [finalMessage, ...state.messages.filter((item) => item.id !== finalMessage.id)].slice(0, 50);
    if (result.record) {
      const meta = result.record.status === "written" ? "已写入 inbox" : "已进入管理员确认队列";
      showToast(meta, "success");
      await loadTriageRecords();
    }
    await loadHistory();
    setStatus("就绪", "status");
  } catch (error) {
    if (isAbortError(error) || signal?.aborted) {
      setThoughtMeta(assistant, Date.now() - Number(assistant.dataset.thoughtStartedAt || Date.now()));
      setAssistantText(assistant, "已停止。");
      markStoppedUserMessageEditable(userMessage, question, "triage", assistant);
      setStatus("已停止", "status");
      return;
    }
    setAssistantFailure(assistant, error.message || "请求失败");
    return;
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
  const localDrafts = (state.historyThreads || []).filter((thread) => thread.isLocalDraft);
  const serverThreads = result.threads || groupClientHistory(state.messages);
  state.historyThreads = [
    ...localDrafts.filter((draft) => !serverThreads.some((thread) => thread.id === draft.id)),
    ...serverThreads,
  ];
  renderHistory();
}

function upsertLocalHistoryThread(patch = {}) {
  if (!state.currentThreadId) return;
  const now = new Date().toISOString();
  const mode = patch.mode || state.currentThreadMode || state.selectedMode || "chat";
  const thread = {
    id: state.currentThreadId,
    title: "新对话",
    scopeId: els.scope?.value || "",
    createdAt: now,
    updatedAt: now,
    messageCount: 0,
    mode: mode === "triage" ? "triage" : "chat",
    pinned: false,
    pinnedAt: null,
    messages: [],
    isLocalDraft: true,
  };
  if (patch.title) thread.title = patch.title;
  state.historyThreads = [thread, ...state.historyThreads.filter((item) => item.id !== thread.id)];
}

function removeLocalHistoryThread(id) {
  if (!id) return;
  state.historyThreads = state.historyThreads.filter((thread) => !(thread.id === id && thread.isLocalDraft));
}

function updateLocalHistoryThreadTitle(id, title) {
  if (!id || !title) return;
  state.historyThreads = state.historyThreads.map((thread) => {
    if (thread.id !== id || thread.isLocalDraft !== true) return thread;
    return { ...thread, title, updatedAt: new Date().toISOString() };
  });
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
    row.classList.toggle("is-pinned", thread.pinned === true);
    row.classList.toggle("is-local-draft", thread.isLocalDraft === true);
    row.dataset.title = [thread.title, ...(thread.messages || []).map((message) => message.question)].join(" ");
    row.innerHTML = '<button class="history-pin" type="button" aria-label="置顶历史对话" title="置顶历史对话"></button><button class="history-open" type="button"><span class="history-title"></span><span class="history-meta"><span></span><span></span></span></button><button class="history-delete" type="button" aria-label="删除历史对话" title="删除历史对话">删除</button>';
    const pin = row.querySelector(".history-pin");
    pin.textContent = thread.pinned ? "●" : "○";
    pin.setAttribute("aria-label", thread.pinned ? "取消置顶历史对话" : "置顶历史对话");
    pin.title = thread.pinned ? "取消置顶历史对话" : "置顶历史对话";
    row.querySelector(".history-title").textContent = thread.title || "未命名问答";
    const meta = row.querySelectorAll(".history-meta span");
    meta[0].textContent = [modeLabel(thread.mode), thread.scopeId || "问答", thread.messageCount > 1 ? thread.messageCount + " 条" : ""].filter(Boolean).join(" · ");
    meta[1].textContent = formatHistoryTime(thread.updatedAt || thread.createdAt);
    pin.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleHistoryPin(thread, event.currentTarget);
    });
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

async function toggleHistoryPin(thread, button) {
  if (!thread?.id || !button) return;
  button.disabled = true;
  try {
    const result = await api("/api/history/" + encodeURIComponent(thread.id) + "/pin", {
      method: "POST",
      body: JSON.stringify({ pinned: !thread.pinned }),
    });
    state.messages = result.messages || state.messages;
    state.historyThreads = result.threads || groupClientHistory(state.messages);
    renderHistory();
  } catch (error) {
    showInlineError(error.message);
  } finally {
    button.disabled = false;
  }
}

async function deleteHistoryThread(thread, button) {
  if (!thread?.id || !button) return;
  if (thread.isLocalDraft) {
    removeLocalHistoryThread(thread.id);
    if (state.currentThreadId === thread.id) {
      clearThread();
      renderHistory();
    }
    else renderHistory();
    return;
  }
  if (button.dataset.confirming !== "true") {
    button.dataset.confirming = "true";
    button.classList.add("is-confirming");
    button.textContent = "确认删除";
    button.setAttribute("aria-label", "再次点击确认删除历史对话");
    button.title = "再次点击确认删除";
    clearTimeout(button._confirmTimer);
    button._confirmTimer = setTimeout(() => {
      button.dataset.confirming = "false";
      button.classList.remove("is-confirming");
      button.textContent = "删除";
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
    if (state.currentThreadId === thread.id) {
      clearThread();
      renderHistory();
    }
    else renderHistory();
    showToast("历史对话已删除", "success");
  } catch (error) {
    button.disabled = false;
    button.dataset.confirming = "false";
    button.classList.remove("is-confirming");
    button.textContent = "删除";
    button.setAttribute("aria-label", "删除历史对话");
    button.title = "删除历史对话";
    showInlineError(error.message);
  }
}

function openHistoryThread(thread) {
  setRoute("chat");
  state.currentThreadId = thread.id || newThreadId();
  state.selectedMode = thread.mode === "triage" ? "triage" : "chat";
  lockConversationMode(state.selectedMode);
  els.thread.innerHTML = "";
  els.chatView.classList.remove("is-empty");
  for (const item of (thread.messages || [])) {
    addMessage("user", item.question, "user");
    const assistant = addMessage("assistant", item.answer || "", "assistant", { mode: item.mode });
    setThoughtMeta(assistant, item.elapsedMs);
    renderSources(assistant, item.sources || [], item.answer || "");
    if (item.mode === "triage" && item.triageDraft) renderKtDraftPanel(assistant, { draft: item.triageDraft, message: item }, item.question || "");
    attachAssistantActions(assistant, item, { skipKnowledgeTools: item.mode === "triage" });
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
      mode: first.mode || last.mode || "chat",
      pinned: false,
      pinnedAt: null,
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

function finishAuth(result, options = {}) {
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
  if (!options.silent) showToast("登录成功", "success");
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

function allowedSub2Origins() {
  const origins = new Set();
  const addOrigin = (value) => {
    try {
      const url = new URL(value || "http://127.0.0.1:8080");
      origins.add(url.origin);
      if ((url.hostname === "127.0.0.1" || url.hostname === "localhost") && url.port) {
        origins.add(url.protocol + "//127.0.0.1:" + url.port);
        origins.add(url.protocol + "//localhost:" + url.port);
      }
    } catch {
      origins.add("http://127.0.0.1:8080");
      origins.add("http://localhost:8080");
    }
  };
  addOrigin(state.settings?.sub2?.frontendUrl || "http://127.0.0.1:8080");
  addOrigin("http://127.0.0.1:8080");
  addOrigin("http://localhost:8080");
  return origins;
}

function allowedSub2Origin() {
  try {
    return new URL(state.settings?.sub2?.frontendUrl || "http://127.0.0.1:8080").origin;
  } catch {
    return "http://127.0.0.1:8080";
  }
}

function postSub2ParentMessage(type, payload = {}) {
  if (!window.parent || window.parent === window) return;
  const origins = allowedSub2Origins();
  try {
    const referrerOrigin = document.referrer ? new URL(document.referrer).origin : "";
    if (origins.has(referrerOrigin)) {
      window.parent.postMessage({ type, ...payload }, referrerOrigin);
      return;
    }
  } catch {}
  origins.forEach((origin) => {
    window.parent.postMessage({ type, ...payload }, origin);
  });
}

function announceSub2BridgeReady() {
  postSub2ParentMessage("obsidian-bridge:ready");
}

async function handleSub2SSOMessage(event) {
  if (!allowedSub2Origins().has(event.origin)) return;
  const data = event.data || {};
  if (data.type !== "sub2api:creepee-sso" || !data.ticket) return;
  try {
    const result = await api("/api/auth/sub2-sso", {
      method: "POST",
      body: JSON.stringify({ ticket: data.ticket }),
    });
    finishAuth(result, { silent: true });
    postSub2ParentMessage("obsidian-bridge:sso-complete");
  } catch (error) {
    showInlineError(error.message);
  }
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

function startTriageInlineEdit(id, item) {
  const record = state.triageRecords.find((item) => item.id === id);
  if (!record) return;
  const existing = item.querySelector(".triage-edit-form");
  if (existing) {
    existing.querySelector(".triage-edit-content")?.focus();
    return;
  }
  document.querySelectorAll(".triage-edit-form").forEach((form) => cancelTriageInlineEdit(form.closest(".triage-item")));
  item.classList.add("is-editing");
  const form = document.createElement("form");
  form.className = "triage-edit-form";
  form.innerHTML = '<label><span>内容</span><textarea class="triage-edit-content" rows="5"></textarea></label><div class="triage-edit-grid"><label><span>可能用途</span><textarea class="triage-edit-usage" rows="3"></textarea></label><label><span>来源</span><input class="triage-edit-source"></label><label><span>标签</span><input class="triage-edit-tag"></label><label><span>成熟度</span><select class="triage-edit-maturity"><option value="raw">raw</option><option value="observed">observed</option><option value="verified">verified</option></select></label></div><div class="triage-edit-actions"><button class="bridge-full-btn compact-action triage-edit-save" type="submit">保存</button><button class="bridge-full-btn secondary compact-action triage-edit-cancel" type="button">取消</button></div>';
  form.querySelector(".triage-edit-content").value = record.content || "";
  form.querySelector(".triage-edit-usage").value = record.usage || "待补充";
  form.querySelector(".triage-edit-source").value = record.source || "Bridge triage agent";
  form.querySelector(".triage-edit-tag").value = record.tag || "#未分类";
  form.querySelector(".triage-edit-maturity").value = record.maturity || "raw";
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    saveTriageInlineEdit(id, item, form);
  });
  form.querySelector(".triage-edit-cancel").addEventListener("click", () => cancelTriageInlineEdit(item));
  item.insertBefore(form, item.querySelector(".triage-promote"));
  form.querySelector(".triage-edit-content").focus();
}

function cancelTriageInlineEdit(item) {
  if (!item) return;
  item.querySelector(".triage-edit-form")?.remove();
  item.classList.remove("is-editing");
}

async function saveTriageInlineEdit(id, item, form) {
  const content = form.querySelector(".triage-edit-content").value.trim();
  const usage = form.querySelector(".triage-edit-usage").value.trim();
  const source = form.querySelector(".triage-edit-source").value.trim();
  const tag = form.querySelector(".triage-edit-tag").value.trim();
  const maturity = form.querySelector(".triage-edit-maturity").value;
  if (!content) {
    showInlineError("内容不能为空。");
    return;
  }
  const button = form.querySelector(".triage-edit-save");
  button.disabled = true;
  const old = button.textContent;
  button.textContent = "保存中";
  try {
    const result = await api("/api/triage/" + encodeURIComponent(id), {
      method: "PUT",
      body: JSON.stringify({ content, usage, source, tag, maturity }),
    });
    showToast(result.message || "已更新", "success");
    await loadTriageRecords();
  } catch (error) {
    showInlineError(error.message);
    button.disabled = false;
    button.textContent = old;
  }
}

async function rejectTriage(id, button) {
  const reason = window.prompt("驳回原因", "");
  if (reason === null) return;
  button.disabled = true;
  const old = button.textContent;
  button.textContent = "驳回中";
  try {
    const result = await api("/api/triage/" + encodeURIComponent(id) + "/reject", {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
    showToast(result.message || "已驳回", "success");
    await loadTriageRecords();
  } catch (error) {
    showInlineError(error.message);
    button.disabled = false;
    button.textContent = old;
  }
}

async function withdrawTriage(id, button) {
  if (!window.confirm("撤回这条待确认记录？")) return;
  button.disabled = true;
  const old = button.textContent;
  button.textContent = "撤回中";
  try {
    const result = await api("/api/triage/" + encodeURIComponent(id) + "/withdraw", {
      method: "POST",
      body: "{}",
    });
    showToast(result.message || "已撤回", "success");
    await loadTriageRecords();
  } catch (error) {
    showInlineError(error.message);
    button.disabled = false;
    button.textContent = old;
  }
}

async function deleteTriage(id, button) {
  if (!window.confirm("删除这条 triage 记录？若它已写入 inbox，会同步移除 inbox 条目。")) return;
  button.disabled = true;
  const old = button.textContent;
  button.textContent = "删除中";
  try {
    const result = await api("/api/triage/" + encodeURIComponent(id), {
      method: "DELETE",
    });
    showToast(result.message || "已删除", "success");
    await loadTriageRecords();
  } catch (error) {
    showInlineError(error.message);
    button.disabled = false;
    button.textContent = old;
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
  scope.querySelectorAll(".message-tools .tool-btn").forEach((button) => {
    if (button.dataset.bound) return;
    if (!button.matches('[aria-label="复制消息"]')) return;
    button.dataset.bound = "true";
    button.addEventListener("click", async () => {
      const bubble = button.closest(".message-body")?.querySelector(".bubble");
      if (!bubble) return;
      try {
        await navigator.clipboard.writeText(bubble.innerText);
        button.classList.add("is-copied");
        button.setAttribute("aria-label", "已复制");
        button.title = "已复制";
        setTimeout(() => {
          button.classList.remove("is-copied");
          button.setAttribute("aria-label", "复制消息");
          button.title = "复制消息";
        }, 1000);
      } catch {}
    });
  });
}

function initials(name) {
  return String(name || "你").trim().slice(0, 2).toUpperCase();
}

function userAvatarInitial(name) {
  return String(name || "你").trim().slice(0, 1).toUpperCase();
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

function toggleAccount(event) {
  event.stopPropagation();
  els.accountMenu.classList.toggle("open");
  if (els.accountMenu.classList.contains("open")) positionAccountMenu();
}

els.accountBtn.addEventListener("click", toggleAccount);
els.sidebarFooter.addEventListener("click", (event) => {
  if (event.target.closest("button")) return;
  toggleAccount(event);
});
els.accountMenu.addEventListener("click", (event) => event.stopPropagation());
els.scopePopupBtn.addEventListener("click", toggleScopePopup);
els.scopePopup.addEventListener("click", (event) => event.stopPropagation());
els.chatModeBtn.addEventListener("click", toggleModePopup);
els.modePopup.addEventListener("click", (event) => event.stopPropagation());
els.modePopupList.querySelectorAll("[data-mode-option]").forEach((button) => {
  button.addEventListener("click", () => setSelectedMode(button.dataset.modeOption));
});
els.thread.addEventListener("click", handleStoppedEditClick);
document.addEventListener("click", closeMenus);
window.addEventListener("resize", () => {
  if (els.accountMenu.classList.contains("open")) positionAccountMenu();
});

els.promptInput.addEventListener("input", () => {
  resizeComposer();
  updateSendState();
});
els.composerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (pendingChatAbortController) {
    abortPendingChat();
    return;
  }
  const text = els.promptInput.value.trim();
  if (!text) return;
  const controller = new AbortController();
  pendingChatAbortController = controller;
  const mode = state.selectedMode === "triage" ? "triage" : "chat";
  const stoppedEdit = consumePendingStoppedEdit(mode);
  lockConversationMode(mode);
  els.promptInput.value = "";
  resizeComposer();
  updateSendState();
  try {
    if (state.selectedMode === "triage") await askTriage(text, { signal: controller.signal, edit: stoppedEdit });
    else await ask(text, { signal: controller.signal, edit: stoppedEdit });
  } catch (error) {
    if (!isAbortError(error)) setStatus("失败", "error");
  } finally {
    if (pendingChatAbortController === controller) pendingChatAbortController = null;
    updateSendState();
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

els.scope.addEventListener("change", handleScopeChange);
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
els.triageReloadBtn.addEventListener("click", async () => {
  try {
    await loadTriageRecords();
  } catch (error) {
    els.triageList.innerHTML = '<div class="qa-empty">' + error.message + '</div>';
  }
});
els.triageStatusFilter.addEventListener("change", renderTriageList);
els.triageSearch.addEventListener("input", renderTriageList);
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
els.historySearch.addEventListener("input", () => {
  const query = els.historySearch.value.trim().toLowerCase();
  els.historyList.querySelectorAll(".history-row").forEach((row) => {
    row.style.display = row.dataset.title.toLowerCase().includes(query) ? "" : "none";
  });
});
document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", async () => {
    await navigateTo(item.dataset.view);
  });
});
document.querySelectorAll(".route-back, .settings-link").forEach((item) => {
  item.addEventListener("click", async () => {
    await navigateTo(item.dataset.view);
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
window.addEventListener("message", (event) => {
  handleSub2SSOMessage(event);
});

(async function init() {
  try {
    await loadSettings();
    announceSub2BridgeReady();
    await loadCurrentUser();
    await loadPublicState();
    await loadTriageRecords();
    bindPromptCards();
    resizeComposer();
    updateCollapseLabel();
    updateSendState();
  } catch (error) {
    showInlineError(error.message);
  }
})();
`;
}
