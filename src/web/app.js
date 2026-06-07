export function appJs() {
  return `const storage = {
  session: "obsidian-codex-bridge-session",
  apiToken: "obsidian-codex-bridge-api-token",
};

const state = {
  settings: null,
  user: null,
  sessionToken: localStorage.getItem(storage.session) || "",
};

const els = {
  status: document.getElementById("status"),
  token: document.getElementById("token"),
  scope: document.getElementById("scope"),
  scopeHint: document.getElementById("scopeHint"),
  reload: document.getElementById("reload"),
  messages: document.getElementById("messages"),
  askForm: document.getElementById("askForm"),
  question: document.getElementById("question"),
  send: document.getElementById("send"),
  authForm: document.getElementById("authForm"),
  loginName: document.getElementById("loginName"),
  loginPassword: document.getElementById("loginPassword"),
  login: document.getElementById("login"),
  register: document.getElementById("register"),
  logout: document.getElementById("logout"),
  userPanel: document.getElementById("userPanel"),
  userName: document.getElementById("userName"),
  userTrust: document.getElementById("userTrust"),
  avatar: document.getElementById("avatar"),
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

async function loadSettings() {
  setStatus("连接中", "");
  state.settings = await api("/api/settings");
  els.scope.innerHTML = "";
  for (const scope of state.settings.scopes) {
    const option = document.createElement("option");
    option.value = scope.id;
    option.textContent = scope.label || scope.id;
    els.scope.appendChild(option);
  }
  updateScopeHint();
  setStatus("就绪", "ok");
}

async function loadCurrentUser() {
  if (!state.sessionToken) {
    setUser(null);
    return;
  }
  try {
    const result = await api("/api/auth/me");
    setUser(result.user);
  } catch {
    state.sessionToken = "";
    localStorage.removeItem(storage.session);
    setUser(null);
  }
}

function setUser(user) {
  state.user = user || null;
  if (!state.user) {
    els.userPanel.hidden = true;
    els.authForm.hidden = false;
    els.logout.hidden = true;
    els.authHint.textContent = "用于区分评分来源和计算用户置信度。";
    updateSendState();
    return;
  }
  els.userPanel.hidden = false;
  els.authForm.hidden = true;
  els.logout.hidden = false;
  els.userName.textContent = state.user.displayName || state.user.loginName || state.user.id;
  els.avatar.textContent = initials(els.userName.textContent);
  els.userTrust.textContent = "置信度 " + formatTrust(state.user.trust) + " · 评分 " + (state.user.ratings || 0) + " 次";
  updateSendState();
}

function setStatus(text, kind) {
  els.status.textContent = text;
  els.status.className = "status" + (kind ? " " + kind : "");
}

function updateScopeHint() {
  const scope = state.settings?.scopes.find((item) => item.id === els.scope.value);
  els.scopeHint.textContent = scope ? (scope.description || scope.path || "") : "";
}

function ensureMessageArea() {
  const empty = els.messages.querySelector(".empty-state");
  if (empty) empty.remove();
}

function addMessage(role, body, type = "assistant") {
  ensureMessageArea();
  const node = document.createElement("article");
  node.className = "message " + type;
  node.innerHTML = '<div class="role"></div><div class="bubble"><div class="body"></div></div>';
  node.querySelector(".role").textContent = role;
  node.querySelector(".body").textContent = body;
  els.messages.appendChild(node);
  scrollMessages();
  return node;
}

function addRating(node, message) {
  const bubble = node.querySelector(".bubble");
  const box = document.createElement("div");
  box.className = "rating";
  box.textContent = "评价回答：";
  for (let i = 1; i <= 5; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "star";
    btn.textContent = "★";
    btn.title = String(i);
    btn.addEventListener("click", async () => {
      try {
        const result = await api("/api/rate", {
          method: "POST",
          body: JSON.stringify({ messageId: message.id, stars: i }),
        });
        [...box.querySelectorAll(".star")].forEach((item, idx) => item.classList.toggle("is-active", idx < i));
        const note = box.querySelector(".rating-note") || box.appendChild(document.createElement("span"));
        note.className = "rating-note";
        note.textContent = result.message.qaFile ? "已满足条件并写入 QA" : "已记录评分";
        if (result.user && state.user?.id === result.user.id) setUser(result.user);
      } catch (error) {
        showInlineError(error.message);
      }
    });
    box.appendChild(btn);
  }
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
  if (!state.user) {
    throw new Error("请先登录或注册本地用户。");
  }
  els.send.disabled = true;
  addMessage("你", question, "user");
  const assistant = addMessage("Codex", "", "assistant");
  const body = assistant.querySelector(".body");
  let buffer = "";
  let finalMessage = null;
  let streamError = null;
  setStatus("思考中", "ok");
  const res = await fetch("/api/ask/stream", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      scopeId: els.scope.value,
      question,
    }),
  });
  if (!res.ok || !res.body) {
    throw new Error("请求失败");
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    buffer = parseSse(buffer, (event, data) => {
      if (event === "provider_event" && data.delta) body.textContent += data.delta;
      if (event === "retrieval") renderSources(assistant, data.sources || []);
      if (event === "message") finalMessage = data;
      if (event === "error") streamError = new Error(data.error || "请求失败");
    });
    scrollMessages();
  }
  if (streamError) throw streamError;
  if (finalMessage) {
    body.textContent = finalMessage.answer;
    renderSources(assistant, finalMessage.sources || []);
    addRating(assistant, finalMessage);
  } else if (!body.textContent.trim()) {
    body.textContent = "没有收到回答。";
  }
  setStatus("就绪", "ok");
}

function renderSources(messageNode, sources) {
  if (!sources.length) return;
  const bubble = messageNode.querySelector(".bubble");
  const src = bubble.querySelector(".sources") || bubble.appendChild(document.createElement("div"));
  src.className = "sources";
  src.textContent = "来源：" + sources.join("；");
}

async function submitAuth(mode) {
  const name = els.loginName.value.trim();
  const password = els.loginPassword.value;
  if (!name || !password) {
    els.authHint.textContent = "请输入用户名和密码。";
    return;
  }
  const result = await api(mode === "register" ? "/api/auth/register" : "/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ name, password }),
  });
  state.sessionToken = result.sessionToken;
  localStorage.setItem(storage.session, state.sessionToken);
  els.loginPassword.value = "";
  setUser(result.user);
}

function showInlineError(message) {
  setStatus("失败", "error");
  addMessage("错误", message, "error");
}

function scrollMessages() {
  els.messages.scrollTop = els.messages.scrollHeight;
}

function initials(name) {
  const trimmed = String(name || "U").trim();
  return trimmed.slice(0, 2).toUpperCase();
}

function formatTrust(value) {
  const number = Number.isFinite(value) ? value : 1;
  return Math.round(number * 100) + "%";
}

function resizeComposer() {
  els.question.style.height = "auto";
  els.question.style.height = Math.min(180, Math.max(46, els.question.scrollHeight)) + "px";
}

function updateSendState() {
  els.send.disabled = !state.user;
  els.question.placeholder = state.user
    ? "输入问题。Shift+Enter 换行，Enter 发送。"
    : "请先登录或注册本地用户。";
}

els.authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await submitAuth("login");
  } catch (error) {
    els.authHint.textContent = error.message;
  }
});

els.register.addEventListener("click", async () => {
  try {
    await submitAuth("register");
  } catch (error) {
    els.authHint.textContent = error.message;
  }
});

els.logout.addEventListener("click", async () => {
  try {
    await api("/api/auth/logout", { method: "POST", body: "{}" });
  } catch {}
  state.sessionToken = "";
  localStorage.removeItem(storage.session);
  setUser(null);
});

els.askForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const q = els.question.value.trim();
  if (!q) return;
  els.question.value = "";
  resizeComposer();
  try {
    await ask(q);
  } catch (error) {
    showInlineError(error.message);
  } finally {
    els.send.disabled = false;
  }
});

els.question.addEventListener("input", resizeComposer);
els.question.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    els.askForm.requestSubmit();
  }
});
els.scope.addEventListener("change", updateScopeHint);
els.token.addEventListener("input", () => localStorage.setItem(storage.apiToken, els.token.value.trim()));
els.reload.addEventListener("click", () => loadSettings().catch((error) => showInlineError(error.message)));

(async function init() {
  try {
    await loadSettings();
    await loadCurrentUser();
    resizeComposer();
  } catch (error) {
    setStatus("失败", "error");
    showInlineError(error.message);
  }
})();
`;
}
