import { isQaEligible } from "./complexity.js";

export function isKnowledgeGapMessage(message) {
  return !Array.isArray(message?.sources) || message.sources.length === 0;
}

export function buildQaSuggestion({ message, stars, settings }) {
  const eligible = isQaEligible({ stars, complexity: message.complexity, settings });
  const knowledgeGap = isKnowledgeGapMessage(message);
  return {
    eligible,
    knowledgeGap,
    canConfirm: eligible && knowledgeGap && !message.qaFile,
    reason: knowledgeGap ? "knowledge_gap" : "has_sources",
  };
}
