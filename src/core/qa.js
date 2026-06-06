import fs from "node:fs";
import path from "node:path";

export function appendQaRecord({ scope, settings, record }) {
  const qaDir = path.join(scope.scopeRoot, settings.qa.folderName);
  fs.mkdirSync(qaDir, { recursive: true });
  const file = nextQaFile(qaDir, settings.qa.filePrefix, settings.qa.maxQaFileBytes);
  const date = new Date().toISOString().slice(0, 10);
  const block = [
    "",
    `## ${date}`,
    "",
    `### Q: ${record.question}`,
    "",
    `- qa_id: ${record.id}`,
    `- scope: ${scope.id}`,
    `- stars: ${record.stars}`,
    `- complexity: ${record.complexity}`,
    `- average_rating: ${record.averageRating}`,
    `- risk: ${record.risk || "none"}`,
    `- user_trust: ${record.userTrust}`,
    `- sources: ${record.sources.length ? record.sources.join("；") : "无"}`,
    "",
    "#### A",
    "",
    record.answer.trim(),
    "",
  ].join("\n");
  fs.appendFileSync(file, block);
  return file;
}

export function appendRiskReview({ scope, settings, record, reason }) {
  const qaDir = path.join(scope.scopeRoot, settings.qa.folderName);
  fs.mkdirSync(qaDir, { recursive: true });
  const file = nextQaFile(qaDir, settings.qa.filePrefix, settings.qa.maxQaFileBytes);
  const date = new Date().toISOString().slice(0, 10);
  const block = [
    "",
    `## ${date}`,
    "",
    `### 风险复核: ${record.question}`,
    "",
    `- qa_id: ${record.id}`,
    `- risk: rating_dropped`,
    `- reason: ${reason}`,
    "- action: 后续复用此答案时必须提示用户该答案存在争议，并请求用户补充意见后再结合知识库修订。",
    "",
    "#### 原回答",
    "",
    record.answer.trim(),
    "",
  ].join("\n");
  fs.appendFileSync(file, block);
  return file;
}

export function nextQaFile(dir, prefix, maxBytes) {
  const files = fs
    .readdirSync(dir)
    .filter((name) => name.startsWith(prefix) && name.endsWith(".md"))
    .sort();
  if (!files.length) return path.join(dir, `${prefix}-001.md`);
  const latest = path.join(dir, files.at(-1));
  if (fs.statSync(latest).size < maxBytes) return latest;
  const nextNumber = String(files.length + 1).padStart(3, "0");
  return path.join(dir, `${prefix}-${nextNumber}.md`);
}
