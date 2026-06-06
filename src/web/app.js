export function appJs() {
  return `const state = {
  settings: null,
  activeMessage: null,
};

const els = {
  status: document.getElementById("status"),
  userId: document.getElementById("userId"),
  token: document.getElementById("token"),
  scope: document.getElementById("scope"),
  scopeHint: document.getElementById("scopeHint"),
  reload: document.getElementById("reload"),
  messages: document.getElementById("messages"),
  askForm: document.getElementById("askForm"),
  question: document.getElementById("question"),
  send: document.getElementById("send"),
};

function headers() {
  const token = els.token.value.trim();
  return token ? { Authorization: "Bearer " + token } : {};
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...headers(),
      ...(options.headers || {}),
    },
  });
  if (!res.ok) throw new Error((await res.json()).error || res.statusText);
  return res.json();
}

async function loadSettings() {
  els.status.textContent = "连接中";
  state.settings = await api("/api/settings");
  els.scope.innerHTML = "";
  for (const scope of state.settings.scopes) {
    const option = document.createElement("option");
    option.value = scope.id;
    option.textContent = scope.label || scope.id;
    els.scope.appendChild(option);
  }
  updateScopeHint();
  els.status.textContent = "就绪";
  els.status.className = "status ok";
}

function updateScopeHint() {
  const scope = state.settings?.scopes.find((item) => item.id === els.scope.value);
  els.scopeHint.textContent = scope ? (scope.description || scope.path || "") : "";
}

function addMessage(role, body) {
  const node = document.createElement("article");
  node.className = "message";
  node.innerHTML = '<div class="role"></div><div class="body"></div>';
  node.querySelector(".role").textContent = role;
  node.querySelector(".body").textContent = body;
  els.messages.appendChild(node);
  els.messages.scrollTop = els.messages.scrollHeight;
  return node;
}

function addRating(node, message) {
  const box = document.createElement("div");
  box.className = "rating";
  box.textContent = "评分：";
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
          body: JSON.stringify({ messageId: message.id, stars: i, userId: els.userId.value.trim() || "anonymous" }),
        });
        [...box.querySelectorAll(".star")].forEach((item, idx) => item.classList.toggle("is-active", idx < i));
        const note = box.querySelector(".rating-note") || box.appendChild(document.createElement("span"));
        note.className = "rating-note";
        note.textContent = result.message.qaFile ? "已满足条件并写入 QA" : "已记录评分";
      } catch (error) {
        alert(error.message);
      }
    });
    box.appendChild(btn);
  }
  node.appendChild(box);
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
  els.send.disabled = true;
  addMessage("你", question);
  const assistant = addMessage("Codex", "");
  const body = assistant.querySelector(".body");
  let buffer = "";
  const res = await fetch("/api/ask/stream", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers() },
    body: JSON.stringify({
      userId: els.userId.value.trim() || "anonymous",
      scopeId: els.scope.value,
      question,
    }),
  });
  if (!res.ok || !res.body) {
    throw new Error("请求失败");
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let finalMessage = null;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    buffer = parseSse(buffer, (event, data) => {
      if (event === "provider_event" && data.delta) body.textContent += data.delta;
      if (event === "retrieval" && data.sources?.length) {
        const src = assistant.querySelector(".sources") || assistant.appendChild(document.createElement("div"));
        src.className = "sources";
        src.textContent = "来源：" + data.sources.join("；");
      }
      if (event === "message") finalMessage = data;
      if (event === "error") throw new Error(data.error);
    });
    els.messages.scrollTop = els.messages.scrollHeight;
  }
  if (finalMessage) {
    body.textContent = finalMessage.answer;
    if (finalMessage.sources?.length) {
      const src = assistant.querySelector(".sources") || assistant.appendChild(document.createElement("div"));
      src.className = "sources";
      src.textContent = "来源：" + finalMessage.sources.join("；");
    }
    addRating(assistant, finalMessage);
  }
}

els.askForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const q = els.question.value.trim();
  if (!q) return;
  els.question.value = "";
  try {
    await ask(q);
  } catch (error) {
    addMessage("错误", error.message).classList.add("error");
  } finally {
    els.send.disabled = false;
  }
});

els.question.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    els.askForm.requestSubmit();
  }
});
els.scope.addEventListener("change", updateScopeHint);
els.reload.addEventListener("click", () => loadSettings().catch((error) => alert(error.message)));

loadSettings().catch((error) => {
  els.status.textContent = "失败";
  els.status.className = "status error";
  addMessage("错误", error.message).classList.add("error");
});
`;
}
