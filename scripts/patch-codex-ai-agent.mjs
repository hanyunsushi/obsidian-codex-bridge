import fs from "node:fs";
import path from "node:path";

const PATCH_START = "/* OBSIDIAN_CODEX_BRIDGE_PATCH_START */";
const PATCH_END = "/* OBSIDIAN_CODEX_BRIDGE_PATCH_END */";

const DEFAULT_VAULT = "/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault";

const target = process.argv[2]
  || path.join(DEFAULT_VAULT, ".obsidian/plugins/codex-ai-agent/main.js");

const mainFile = target.endsWith("main.js") ? target : path.join(target, "main.js");
if (!fs.existsSync(mainFile)) {
  throw new Error(`codex-ai-agent main.js not found: ${mainFile}`);
}

const source = fs.readFileSync(mainFile, "utf8");
if (!source.includes("module.exports = module.exports.default;")) {
  throw new Error("Unexpected codex-ai-agent bundle shape. Refusing to patch without the CommonJS export marker.");
}

const patch = bridgePatch();
const existingStart = source.indexOf(PATCH_START);
const existingEnd = source.indexOf(PATCH_END);

if (existingStart >= 0) {
  if (existingEnd < existingStart) {
    throw new Error("Found patch start marker without a valid end marker.");
  }
  const existingEndOffset = existingEnd + PATCH_END.length;
  const currentPatch = source.slice(existingStart, existingEndOffset);
  if (currentPatch === patch) {
    console.log(`bridgeAsk patch already current: ${mainFile}`);
    process.exit(0);
  }
}

const stamp = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
const backup = `${mainFile}.bak-bridge-${stamp}`;
fs.copyFileSync(mainFile, backup);
const nextSource = existingStart >= 0
  ? `${source.slice(0, existingStart).trimEnd()}\n\n${patch}\n${source.slice(existingEnd + PATCH_END.length).trimStart()}`
  : `${source.trimEnd()}\n\n${patch}\n`;
fs.writeFileSync(mainFile, nextSource, "utf8");
console.log(`${existingStart >= 0 ? "updated" : "patched"} bridgeAsk in ${mainFile}`);
console.log(`backup: ${backup}`);

function bridgePatch() {
  return `${PATCH_START}
(function installObsidianCodexBridgePatch() {
  const PluginClass = module.exports && (module.exports.default || module.exports);
  if (!PluginClass || !PluginClass.prototype) return;
  if (PluginClass.prototype.__obsidianCodexBridgePatched) return;

  const modelMap = {
    "GPT-5.5": "gpt-5.5",
    "GPT-5.4": "gpt-5.4",
    "GPT-5.4 Mini": "gpt-5.4-mini",
    "GPT-5.3 Codex": "gpt-5.3-codex"
  };
  const effortMap = {
    Auto: null,
    Low: "low",
    Medium: "medium",
    High: "high",
    "Extra High": "xhigh"
  };

  PluginClass.prototype.__obsidianCodexBridgePatched = true;

  PluginClass.prototype.bridgeAsk = function bridgeAsk(request = {}) {
    const question = String(request.question || "").trim();
    if (!question) return Promise.reject(new Error("Question is required."));

    const settings = this.getSettings ? this.getSettings() : {};
    const scope = normalizeScope(request.scope);
    const context = Array.isArray(request.context) ? request.context : [];
    const sourceItems = context.filter((item) => item && item.kind !== "skill");
    const sources = sourceItems.map((item) => item && item.path).filter(Boolean);
    const cwd = scope.scopeRoot || getVaultRoot(this);
    const defaultCodexBin = typeof L !== "undefined" ? L : "codex";
    const codexBin = process.env.CODEX_BIN || settings.codexBin || defaultCodexBin;
    const extraPath = getParentPath(settings.nodeBin || "");
    const adapterMode = settings.adapterMode || "app-server";
    const AdapterClass = adapterMode === "exec-json"
      ? (typeof Q !== "undefined" ? Q : null)
      : (typeof J !== "undefined" ? J : null);
    if (!AdapterClass) {
      return Promise.reject(new Error("codex-ai-agent adapter internals are not available. Re-check the upstream bundle before patching."));
    }
    const adapter = new AdapterClass();
    const prompt = buildBridgePrompt({ question, scope, context });
    let answer = "";
    let lastError = null;
    let finished = false;
    let handle = null;

    return new Promise((resolve, reject) => {
      const cleanup = () => {
        if (request.signal && abort) request.signal.removeEventListener("abort", abort);
      };
      const complete = (fn, value) => {
        if (finished) return;
        finished = true;
        cleanup();
        fn(value);
      };
      const abort = () => {
        try { handle && handle.cancel && handle.cancel(); } catch {}
        complete(reject, new Error("Request aborted"));
      };
      if (request.signal) {
        if (request.signal.aborted) return abort();
        request.signal.addEventListener("abort", abort, { once: true });
      }

      const onEvent = (event) => {
        try { request.onEvent && request.onEvent(event); } catch {}
        if (!event || typeof event !== "object") return;
        if (event.type === "message_delta") answer += event.delta || "";
        if (event.type === "message" && !answer) answer = event.markdown || "";
        if (event.type === "error") lastError = new Error(event.message || event.title || "Codex agent error");
      };

      try {
        handle = adapter.start({
          codexBin,
          extraPath,
          args: [
            "exec", "--json", "--color", "never",
            "--sandbox", "read-only",
            "--ephemeral",
            "--skip-git-repo-check",
            "-C", cwd,
            "-m", modelMap[settings.defaultModel] || "gpt-5.5",
            "-"
          ],
          cwd,
          prompt,
          threadId: undefined,
          model: modelMap[settings.defaultModel] || "gpt-5.5",
          sandboxMode: "read-only",
          approvalPolicy: "never",
          reasoningEffort: Object.prototype.hasOwnProperty.call(effortMap, settings.defaultReasoningLevel)
            ? effortMap[settings.defaultReasoningLevel]
            : "medium"
        }, onEvent, (code) => {
          if (code === 0) {
            const finalAnswer = answer.trim() || "知识库中未找到充分依据。";
            complete(resolve, {
              answer: finalAnswer,
              sources: extractCitedSources(finalAnswer, sources),
              provider: "codex-ai-agent"
            });
            return;
          }
          complete(reject, lastError || new Error("Codex exited with code " + (code == null ? "unknown" : code) + "."));
        });
      } catch (error) {
        complete(reject, error);
      }
    });
  };

  function normalizeScope(scope = {}) {
    return {
      id: String(scope.id || "default"),
      label: String(scope.label || scope.id || "default"),
      path: String(scope.path || "."),
      scopeRoot: typeof scope.scopeRoot === "string" ? scope.scopeRoot : ""
    };
  }

  function getVaultRoot(plugin) {
    const adapter = plugin && plugin.app && plugin.app.vault && plugin.app.vault.adapter;
    if (adapter && typeof adapter.getBasePath === "function") return adapter.getBasePath();
    return typeof process !== "undefined" && typeof process.cwd === "function" ? process.cwd() : ".";
  }

  function getParentPath(value) {
    const text = String(value || "").trim();
    const index = text.lastIndexOf("/");
    return index > 0 ? text.slice(0, index) : "";
  }

  function extractCitedSources(answer, sources) {
    const text = String(answer || "");
    const seen = new Set();
    return (sources || []).map((source) => String(source || "").trim()).filter(Boolean).filter((source) => {
      if (seen.has(source)) return false;
      seen.add(source);
      const fileName = source.split("/").pop();
      return text.includes(source) || (fileName && text.includes(fileName));
    });
  }

  function buildBridgePrompt({ question, scope, context }) {
    const skillItems = context.filter((item) => item && item.kind === "skill");
    const sourceItems = context.filter((item) => item && item.kind !== "skill");
    const skillText = skillItems.length
      ? skillItems.map((item) => [
          "[Requested Codex skill: " + (item.label || item.name || "unnamed") + "]",
          item.path ? "Source: " + item.path : "",
          "",
          item.text || item.instructions || ""
        ].filter(Boolean).join("\\n")).join("\\n\\n---\\n\\n")
      : "";
    const contextText = sourceItems.length
      ? sourceItems.map((item, index) => [
          "## Source " + (index + 1) + ": " + (item.path || "unknown"),
          "",
          item.excerpt || item.text || ""
        ].join("\\n")).join("\\n\\n---\\n\\n")
      : "未在当前范围内预检索到命中的 Markdown 片段。";
    const lines = [
      "你正在通过 Obsidian 的 codex-ai-agent 插件被本地网页桥接调用。",
      "请用中文回答用户问题。"
    ];

    if (skillText) {
      lines.push(
        "本次请求显式选择了下方 Codex skill。必须按 skill 和用户任务执行；若它要求 JSON 或分诊输出，以用户问题中的格式要求为准。",
        "不要直接修改文件，不要联网，不要访问当前允许范围之外的路径。实际写入只由 Obsidian Bridge 后端按权限完成。"
      );
    } else {
      lines.push(
        "只做问答和只读核查，不要修改文件，不要联网，不要访问当前允许范围之外的路径。",
        "优先基于下方 Obsidian 知识库片段回答。若依据不足，直接说明知识库中未找到充分依据，并列出仍需补充的信息。",
        "回答末尾必须给出依据文件列表，只列出实际使用的文件路径。"
      );
    }

    lines.push(
      "",
      "当前允许范围：" + scope.label + " (" + scope.path + ")",
      "当前工作目录：" + (scope.scopeRoot || scope.path)
    );
    if (skillText) {
      lines.push("", "已加载 Codex Skill：", skillText);
    }
    lines.push(
      "",
      "用户问题：",
      question,
      "",
      "可用知识库片段：",
      contextText
    );
    return lines.join("\\n");
  }
})();
${PATCH_END}`;
}
