import { spawn } from "node:child_process";

export async function askWithProvider({ settings, scope, question, context, signal, onEvent }) {
  if (settings.codex.provider === "mock") {
    return askWithMock({ question, context, onEvent });
  }
  return askWithCodexAppServer({ settings, scope, question, context, signal, onEvent });
}

function askWithMock({ question, context, onEvent }) {
  const sources = context.map((item) => item.path);
  const answer = [
    "这是 mock 模式回答，用于验证桥接、范围、评分和 QA 写回。",
    "",
    `问题：${question}`,
    "",
    sources.length ? `已检索来源：${sources.join("；")}` : "当前范围内没有命中的 Markdown 片段。",
  ].join("\n");
  onEvent?.({ type: "message_delta", delta: answer });
  return Promise.resolve({ answer, sources, provider: "mock" });
}

function askWithCodexAppServer({ settings, scope, question, context, signal, onEvent }) {
  return new Promise((resolve, reject) => {
    const client = new CodexAppServerClient({ settings, scope, question, context, onEvent, resolve, reject });
    client.start();
    const abort = () => client.cancel(new Error("Request aborted"));
    signal?.addEventListener("abort", abort, { once: true });
  });
}

class CodexAppServerClient {
  constructor({ settings, scope, question, context, onEvent, resolve, reject }) {
    this.settings = settings;
    this.scope = scope;
    this.question = question;
    this.context = context;
    this.onEvent = onEvent;
    this.resolve = resolve;
    this.reject = reject;
    this.nextId = 1;
    this.pending = new Map();
    this.stdoutBuffer = "";
    this.stderrBuffer = "";
    this.answer = "";
    this.sources = context.map((item) => item.path);
    this.done = false;
    this.threadId = null;
    this.timer = null;
  }

  start() {
    const env = this.settings.codex.extraPath
      ? { ...process.env, PATH: `${this.settings.codex.extraPath}:${process.env.PATH || ""}` }
      : process.env;
    this.child = spawn(this.settings.codex.bin, ["app-server", "--listen", "stdio://"], {
      cwd: this.scope.scopeRoot,
      stdio: ["pipe", "pipe", "pipe"],
      env,
    });

    this.timer = setTimeout(() => this.cancel(new Error("Codex request timed out")), this.settings.codex.timeoutMs);
    this.child.stdout.on("data", (chunk) => this.handleStdout(chunk));
    this.child.stderr.on("data", (chunk) => this.handleStderr(chunk));
    this.child.on("error", (error) => this.fail(new Error(`${error.message}. Tried: ${this.settings.codex.bin}`)));
    this.child.on("close", (code) => {
      if (!this.done && code !== 0) this.fail(new Error(`Codex exited with code ${code}`));
    });

    this.sendRequest("initialize", {
      clientInfo: { name: "obsidian-codex-bridge", title: "Obsidian Codex Bridge", version: "0.1.0" },
      capabilities: { experimentalApi: true, requestAttestation: false },
    }, (reply) => {
      if (reply.error) return this.fail(new Error(this.describeError(reply.error)));
      this.startThread();
    });
  }

  startThread() {
    this.sendRequest("thread/start", {
      model: this.settings.codex.model,
      cwd: this.scope.scopeRoot,
      approvalPolicy: "never",
      approvalsReviewer: "user",
      sandbox: "read-only",
      baseInstructions: null,
      developerInstructions: "你只能基于用户指定的 Obsidian 范围和已提供的文档片段回答。不要联网，不要写文件，不要访问范围外路径。若知识库依据不足，请明确说未找到充分依据。",
      ephemeral: true,
    }, (reply) => {
      if (reply.error) return this.fail(new Error(this.describeError(reply.error)));
      this.threadId = reply.result?.thread?.id;
      if (!this.threadId) return this.fail(new Error("Codex app-server did not return a thread id"));
      this.onEvent?.({ type: "thread", threadId: this.threadId });
      this.startTurn();
    });
  }

  startTurn() {
    this.sendRequest("turn/start", {
      threadId: this.threadId,
      input: [{ type: "text", text: this.buildPrompt(), text_elements: [] }],
      cwd: this.scope.scopeRoot,
      approvalPolicy: "never",
      approvalsReviewer: "user",
      sandboxPolicy: { type: "readOnly", networkAccess: false },
      model: this.settings.codex.model,
      effort: this.settings.codex.reasoningEffort || null,
    }, (reply) => {
      if (reply.error) this.fail(new Error(this.describeError(reply.error)));
    });
  }

  buildPrompt() {
    const contextText = this.context.length
      ? this.context.map((item, index) => [
        `## Source ${index + 1}: ${item.path}`,
        "",
        item.excerpt,
      ].join("\n")).join("\n\n---\n\n")
      : "未在当前范围内预检索到命中的 Markdown 片段。你可以据此说明知识库依据不足。";

    return [
      "请用中文回答用户问题。",
      "优先基于下方 Obsidian 知识库片段，不要把网络搜索内容当作依据。",
      "如果依据不足，直接说明知识库中未找到充分依据，并列出仍需补充的信息。",
      "回答末尾必须给出 `依据文件` 列表，只列出实际使用的文件路径。",
      "",
      `当前允许范围：${this.scope.label} (${this.scope.path})`,
      "",
      "用户问题：",
      this.question,
      "",
      "可用知识库片段：",
      contextText,
    ].join("\n");
  }

  handleStdout(chunk) {
    this.stdoutBuffer += chunk.toString();
    const lines = this.stdoutBuffer.split(/\r?\n/);
    this.stdoutBuffer = lines.pop() || "";
    for (const line of lines) this.handleLine(line);
  }

  handleStderr(chunk) {
    this.stderrBuffer += chunk.toString();
    const lines = this.stderrBuffer.split(/\r?\n/);
    this.stderrBuffer = lines.pop() || "";
    for (const line of lines) {
      const text = line.trim();
      if (text && !this.shouldIgnoreLog(text)) {
        this.onEvent?.({ type: "status", title: "Codex", detail: text.slice(0, 200) });
      }
    }
  }

  handleLine(line) {
    const text = line.trim();
    if (!text) return;
    let message;
    try {
      message = JSON.parse(text);
    } catch {
      this.onEvent?.({ type: "status", title: "Codex", detail: text.slice(0, 200) });
      return;
    }

    if (Object.prototype.hasOwnProperty.call(message, "id") && (message.result || message.error)) {
      const cb = this.pending.get(message.id);
      if (cb) {
        this.pending.delete(message.id);
        cb(message);
      }
      return;
    }

    if (message.id && message.method) {
      this.sendResponse(message.id, { decision: "deny" });
      return;
    }

    this.handleNotification(message);
  }

  handleNotification(message) {
    const method = message.method;
    const params = message.params || {};
    if (method === "item/agentMessage/delta") {
      const delta = params.delta || "";
      this.answer += delta;
      this.onEvent?.({ type: "message_delta", delta });
      return;
    }
    if (method === "item/completed" && params.item?.type === "agentMessage") {
      const text = params.item.text || "";
      if (text && !this.answer) {
        this.answer = text;
        this.onEvent?.({ type: "message", markdown: text });
      }
      return;
    }
    if (method === "turn/plan/updated") {
      this.onEvent?.({ type: "plan", title: params.explanation || "Plan" });
      return;
    }
    if (method === "turn/completed") {
      this.finish();
      return;
    }
    if (method === "error") {
      this.fail(new Error(this.describeError(params)));
    }
  }

  sendRequest(method, params, cb) {
    const id = this.nextId++;
    this.pending.set(id, cb);
    this.write({ id, method, params });
  }

  sendResponse(id, result) {
    this.write({ id, result });
  }

  write(payload) {
    if (!this.child?.killed) {
      this.child.stdin.write(`${JSON.stringify(payload)}\n`);
    }
  }

  finish() {
    if (this.done) return;
    this.done = true;
    clearTimeout(this.timer);
    this.child?.kill();
    this.resolve({
      answer: this.answer.trim() || "知识库中未找到充分依据。",
      sources: this.sources,
      provider: "codex",
    });
  }

  fail(error) {
    if (this.done) return;
    this.done = true;
    clearTimeout(this.timer);
    this.child?.kill();
    this.reject(error);
  }

  cancel(error) {
    this.fail(error);
  }

  describeError(error) {
    if (!error) return "Unknown error";
    if (typeof error === "string") return error;
    if (typeof error.message === "string") return error.message;
    return JSON.stringify(error).slice(0, 1000);
  }

  shouldIgnoreLog(text) {
    return text.includes("WARN codex_core_plugins") || text.includes("WARN codex_core_skills");
  }
}
