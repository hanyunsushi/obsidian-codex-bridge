export function isKnowledgeGapMessage(message) {
  return !Array.isArray(message?.sources) || message.sources.length === 0;
}

export function buildQaSuggestion({ message }) {
  const knowledgeGap = isKnowledgeGapMessage(message);
  return {
    knowledgeGap,
    canConfirm: knowledgeGap && !message.qaFile && message.qaDismissed !== true,
    dismissed: message.qaDismissed === true,
    reason: knowledgeGap ? "knowledge_gap" : "has_sources",
  };
}
