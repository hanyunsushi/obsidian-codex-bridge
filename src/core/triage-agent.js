const DEFAULT_AGENT_NAME = "Hermes";

export function buildTriageAgentQuestion({ input, scope, user, isAdmin }) {
  const scopeLabel = scope?.label || scope?.id || "当前范围";
  const login = user?.displayName || user?.loginName || user?.id || "当前用户";
  const permissionLine = isAdmin
    ? "当前用户是管理员。如果信息足够写入，Bridge 会直接写入当前 scope 的 inbox。"
    : "当前用户是普通用户。如果信息足够写入，Bridge 会先提交给管理员确认，不会直接写入。";

  return [
    `你是 ${DEFAULT_AGENT_NAME}，一个独立的 Obsidian 知识分诊 agent。`,
    "",
    "你的任务不是普通聊天，而是根据 knowledge-triage 规则判断用户输入是否应该进入知识库收件箱。",
    "规则：",
    "- 使用中文回复，语气简洁、像一个可靠的知识库编辑。",
    "- 优先执行 inbox-first：先进入收件箱，不直接晋升正式文档。",
    "- 如果信息太模糊，先追问，不要写入。",
    "- 如果用户明确要求记录、写入、沉淀，或输入本身是可复用事实/经验/流程/口径，应建议写入。",
    "- 不要声称你已经写文件；真正写入由 Bridge 后端完成。",
    "- tag 必须以 # 开头。",
    "- maturity 只能是 raw、observed、verified。",
    "",
    `当前用户：${login}`,
    `当前知识范围：${scopeLabel}`,
    permissionLine,
    "",
    "请只返回一个 JSON 对象，不要输出 Markdown 围栏，不要输出额外解释。格式：",
    JSON.stringify({
      reply: "给用户看的中文回复",
      shouldWrite: true,
      content: "应写入 inbox 的精炼内容",
      usage: "这条信息未来适合在哪类问题中复用",
      tag: "#未分类",
      maturity: "raw",
      source: `${DEFAULT_AGENT_NAME} triage: ${login}`,
    }, null, 2),
    "",
    "用户输入：",
    input,
  ].join("\n");
}

export function parseTriageAgentDecision(answer) {
  const text = String(answer || "").trim();
  if (!text) return null;

  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const jsonText = fenced ? fenced[1].trim() : extractFirstJsonObject(text);
  if (!jsonText) return null;

  try {
    return JSON.parse(jsonText);
  } catch {
    return null;
  }
}

export function normalizeTriageAgentDecision({ decision, fallbackReply, input, source }) {
  const raw = decision && typeof decision === "object" ? decision : {};
  const reply = String(raw.reply || fallbackReply || "我需要更多上下文，才能判断是否适合写入知识库。").trim();
  const action = String(raw.action || "").trim().toLowerCase();
  const shouldWrite = raw.shouldWrite === true || ["write", "record", "capture", "inbox"].includes(action);
  const content = String(raw.content || raw.note || raw.summary || (shouldWrite ? input : "") || "").trim();

  return {
    reply,
    shouldWrite: shouldWrite && Boolean(content),
    content,
    usage: String(raw.usage || raw.reason || "后续知识库问答复用").trim(),
    tag: normalizeTag(raw.tag || "#未分类"),
    maturity: String(raw.maturity || "raw").trim(),
    source: String(raw.source || source || `${DEFAULT_AGENT_NAME} triage agent`).trim(),
  };
}

function normalizeTag(value) {
  const tag = String(value || "").trim() || "#未分类";
  return tag.startsWith("#") ? tag : `#${tag}`;
}

function extractFirstJsonObject(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return "";
  return text.slice(start, end + 1);
}
