export function computeComplexity({ question, answer, sources = [] }) {
  const q = String(question || "");
  const a = String(answer || "");
  let score = 0;
  if (q.length >= 18) score += 0.18;
  if (q.length >= 40) score += 0.12;
  if (/(为什么|如何|怎么|比较|区别|流程|判断|是否|影响|风险|方案|原因|优化|策略)/u.test(q)) score += 0.2;
  if (a.length >= 240) score += 0.18;
  if (a.length >= 600) score += 0.12;
  if (sources.length >= 2) score += 0.12;
  if (sources.length >= 4) score += 0.08;
  return Math.max(0, Math.min(1, Number(score.toFixed(2))));
}

export function isQaEligible({ stars, complexity, settings }) {
  return stars >= settings.qa.minStars && complexity >= settings.qa.minComplexity;
}
