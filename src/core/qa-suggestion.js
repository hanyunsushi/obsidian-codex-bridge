export function isKnowledgeGapMessage(message) {
  return !Array.isArray(message?.sources) || message.sources.length === 0;
}

export function isSubstantiveQaMessage(message) {
  const question = normalizeText(message?.question);
  const answer = normalizeText(message?.answer);
  if (isGreetingOnly(question)) return false;
  if (isLowInformationAnswer(answer)) return false;
  return question.length >= 6 && answer.length >= 18;
}

export function buildQaSuggestion({ message }) {
  const knowledgeGap = isKnowledgeGapMessage(message);
  const substantive = isSubstantiveQaMessage(message);
  return {
    knowledgeGap,
    canConfirm: knowledgeGap && substantive && !message.qaFile && !message.qaTriageRecordId && message.qaDismissed !== true,
    dismissed: message.qaDismissed === true,
    reason: knowledgeGap ? (substantive ? "knowledge_gap" : "not_substantive") : "has_sources",
  };
}

function normalizeText(value) {
  return String(value || "").trim().replace(/\s+/g, "");
}

function isGreetingOnly(text) {
  const normalized = normalizeText(text).replace(/[!！?？。,.，~～哈啊呀呢吗嘛呐]+$/g, "");
  return /^(你?好|您好|hi|hello|hey|在吗|哈喽)$/i.test(normalized);
}

function isLowInformationAnswer(text) {
  const normalized = normalizeText(text);
  if (!normalized) return true;
  if (/^(不知道|不清楚|没有找到|未找到|无法回答|你好.*帮.*|请问.*帮.*)$/i.test(normalized)) return true;
  return normalized.length < 18;
}
