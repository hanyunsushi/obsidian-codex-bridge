const DECISIONS = new Set(["allow", "duplicate", "conflict", "unclear"]);

export function buildQaPreflightQuestion({ scope, message, context = [] }) {
  return buildKnowledgeWritePreflightQuestion({
    scope,
    candidate: {
      type: "qa",
      question: message?.question || "",
      answer: message?.answer || "",
      sources: Array.isArray(message?.sources) ? message.sources : [],
    },
    context,
  });
}

export function buildKnowledgeWritePreflightQuestion({ scope, candidate, context = [] }) {
  const scopeLabel = scope?.label || scope?.id || "当前范围";
  const contextList = context.map((item, index) => ({
    index: index + 1,
    path: item.path,
    excerpt: String(item.excerpt || "").slice(0, 1200),
  }));

  return [
    "这是知识写入前的重复和冲突检查。",
    "你不是在回答用户问题，而是在判断候选内容是否适合写入当前知识范围。",
    "",
    "规则：",
    "- 只检查当前知识范围，不要建议写到其他范围。",
    "- 如果现有内容已经覆盖同义问题，decision 返回 duplicate。",
    "- 如果候选答案与现有资料冲突、过期或口径不一致，decision 返回 conflict。",
    "- 如果资料不足以判断但也不应直接写入，decision 返回 unclear。",
    "- 只有没有发现重复或冲突时，decision 才返回 allow。",
    "- 请只返回一个 JSON 对象，不要输出 Markdown 围栏，不要输出额外解释。",
    "",
    `当前知识范围：${scopeLabel}`,
    "",
    "候选内容：",
    JSON.stringify(candidate || {}, null, 2),
    "",
    "当前范围内检索到的相近内容：",
    JSON.stringify(contextList, null, 2),
    "",
    "返回格式：",
    JSON.stringify({
      decision: "allow",
      reason: "没有发现重复或冲突。",
      matches: [],
    }, null, 2),
  ].join("\n");
}

export function parseQaPreflightDecision(answer) {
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

export function normalizeQaPreflightDecision(decision) {
  const raw = decision && typeof decision === "object" ? decision : {};
  const value = String(raw.decision || raw.action || raw.status || "unclear").trim().toLowerCase();
  const normalized = DECISIONS.has(value) ? value : "unclear";
  const matches = Array.isArray(raw.matches)
    ? raw.matches.map((item) => String(item || "").trim()).filter(Boolean).slice(0, 10)
    : [];
  const reason = String(raw.reason || raw.message || defaultReason(normalized)).trim();
  return {
    decision: normalized,
    canWrite: normalized === "allow",
    reason,
    matches,
  };
}

function defaultReason(decision) {
  if (decision === "duplicate") return "当前范围内可能已有重复内容。";
  if (decision === "conflict") return "候选 Q&A 与当前范围内资料可能冲突。";
  if (decision === "allow") return "没有发现重复或冲突。";
  return "无法确认是否存在重复或冲突。";
}

function extractFirstJsonObject(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return "";
  return text.slice(start, end + 1);
}
