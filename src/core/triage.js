import fs from "node:fs";
import path from "node:path";
import { isInside, vaultRelative } from "./scope.js";

const MATURITIES = new Set(["raw", "observed", "verified"]);

export function normalizeTriageInput(input = {}, settings = {}) {
  const content = String(input.content || "").trim();
  if (!content) throw Object.assign(new Error("Triage content is required."), { status: 400 });
  const normalized = {
    content,
    usage: String(input.usage || "").trim() || "待补充",
    source: String(input.source || "").trim() || "Bridge triage agent",
    tag: normalizeTag(input.tag || settings.triage?.defaultTag || "#未分类"),
    maturity: normalizeMaturity(input.maturity || settings.triage?.defaultMaturity),
  };
  const originalContent = String(input.originalContent || "").trim();
  const optimizedContent = String(input.optimizedContent || "").trim();
  const triageChoice = String(input.triageChoice || "").trim();
  const triageDraft = input.triageDraft && typeof input.triageDraft === "object" ? input.triageDraft : null;
  const process = input.process && typeof input.process === "object" ? input.process : null;
  if (originalContent) normalized.originalContent = originalContent;
  if (optimizedContent) normalized.optimizedContent = optimizedContent;
  if (triageChoice) normalized.triageChoice = triageChoice;
  if (triageDraft) normalized.triageDraft = triageDraft;
  if (process) normalized.process = process;
  const sourceType = String(input.sourceType || "").trim();
  const sourceMessageId = String(input.sourceMessageId || "").trim();
  if (sourceType) normalized.sourceType = sourceType;
  if (sourceMessageId) normalized.sourceMessageId = sourceMessageId;
  if (input.writePreflight && typeof input.writePreflight === "object") normalized.writePreflight = input.writePreflight;
  if (input.qaPreflight && typeof input.qaPreflight === "object") normalized.qaPreflight = input.qaPreflight;
  if (input.qaMeta && typeof input.qaMeta === "object") normalized.qaMeta = input.qaMeta;
  return normalized;
}

export function appendTriageInbox({ scope, settings, record }) {
  const triageSettings = settings.triage || {};
  const folderName = triageSettings.folderName || "00-inbox";
  const prefix = triageSettings.scopeFilePrefixes?.[scope.id] || triageSettings.filePrefix || "知识库琐碎信息收件箱";
  const inboxDir = path.join(scope.scopeRoot, folderName);
  fs.mkdirSync(inboxDir, { recursive: true });
  const file = nextNumberedFile(inboxDir, prefix, triageSettings.maxInboxFileBytes || 4 * 1024 * 1024);
  const date = new Date().toISOString().slice(0, 10);
  const entry = formatTriageInboxEntry(record);
  appendUnderDateHeading(file, prefix, date, entry);
  return file;
}

export function replaceTriageInboxEntry({ scope, settings, record }) {
  const removed = removeTriageInboxEntry({ record });
  const inboxFile = appendTriageInbox({ scope, settings, record });
  return { removed: removed.removed, file: inboxFile };
}

export function removeTriageInboxEntry({ record }) {
  const file = record?.inboxFile;
  const id = String(record?.id || "").trim();
  if (!file || !id || !fs.existsSync(file)) return { removed: false, file };

  const text = fs.readFileSync(file, "utf8");
  const lines = text.split("\n");
  const marker = `triage_id：${id}`;
  const markerIndex = lines.findIndex((line) => line.trim() === marker);
  if (markerIndex === -1) return { removed: false, file };

  let start = markerIndex;
  while (start >= 0 && !/^- \[ \] /.test(lines[start])) start -= 1;
  if (start < 0) return { removed: false, file };

  let end = markerIndex + 1;
  while (end < lines.length && !isTriageEntryBoundary(lines[end])) end += 1;

  const next = [...lines.slice(0, start), ...lines.slice(end)].join("\n").replace(/\n{4,}/g, "\n\n\n");
  fs.writeFileSync(file, next);
  return { removed: true, file };
}

function isTriageEntryBoundary(line) {
  return /^- \[ \] /.test(line) || /^## \d{4}-\d{2}-\d{2}\s*$/.test(line);
}

export function appendTriagePromotion({ scope, record, targetPath, adminUser }) {
  const target = resolvePromotionTarget(scope, targetPath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const date = new Date().toISOString().slice(0, 10);
  const block = [
    "",
    `## ${date}`,
    "",
    `### Triage 晋升：${firstLine(record.content)}`,
    "",
    `- triage_id: ${record.id}`,
    `- source_inbox: ${record.inboxFile ? vaultRelative(scope.vaultRoot, record.inboxFile) : "pending"}`,
    `- confirmed_by: ${adminUser?.loginName || adminUser?.displayName || adminUser?.id || "admin"}`,
    `- maturity: ${record.maturity || "raw"}`,
    `- tag: ${record.tag || "#未分类"}`,
    "",
    "#### 内容",
    "",
    record.content,
    "",
    "#### 可能用途",
    "",
    record.usage || "待补充",
    "",
    "#### 来源",
    "",
    record.source || "Bridge triage agent",
    "",
  ].join("\n");
  fs.appendFileSync(target, block);
  return target;
}

export function resolvePromotionTarget(scope, targetPath) {
  const rel = String(targetPath || "").trim();
  if (!rel) throw Object.assign(new Error("Promotion target path is required."), { status: 400 });
  if (!rel.endsWith(".md")) throw Object.assign(new Error("Promotion target must be a Markdown file."), { status: 400 });
  const target = path.resolve(scope.scopeRoot, rel);
  if (!isInside(scope.scopeRoot, target)) {
    throw Object.assign(new Error("Promotion target escapes the selected scope."), { status: 400 });
  }
  return target;
}

export function nextNumberedFile(dir, prefix, maxBytes) {
  const files = fs
    .readdirSync(dir)
    .filter((name) => name.startsWith(prefix) && name.endsWith(".md"))
    .sort();
  if (!files.length) return path.join(dir, `${prefix}-001.md`);
  const latest = path.join(dir, files.at(-1));
  if (fs.statSync(latest).size < maxBytes) return latest;
  const match = files.at(-1).match(/-(\d+)\.md$/);
  const nextNumber = String(match ? Number(match[1]) + 1 : files.length + 1).padStart(3, "0");
  return path.join(dir, `${prefix}-${nextNumber}.md`);
}

function formatTriageInboxEntry(record) {
  const lines = [
    `- [ ] ${record.tag || "#未分类"} 成熟度: ${record.maturity || "raw"}`,
    ...formatIndentedField("内容", record.content),
    ...formatIndentedField("可能用途", record.usage || "待补充"),
    ...formatIndentedField("来源", record.source || "Bridge triage agent"),
  ];
  if (record.sourceType) lines.push(`  来源类型：${record.sourceType}`);
  if (record.sourceMessageId) lines.push(`  source_message_id：${record.sourceMessageId}`);
  lines.push(`  triage_id：${record.id}`, "");
  return lines.join("\n");
}

function formatIndentedField(label, value) {
  const text = String(value || "").trim();
  const lines = text ? text.split(/\r?\n/) : ["待补充"];
  return lines.map((line, index) => (index === 0 ? `  ${label}：${line}` : `    ${line}`));
}

function appendUnderDateHeading(file, title, date, entry) {
  let text = "";
  if (fs.existsSync(file)) text = fs.readFileSync(file, "utf8");
  if (!text.trim()) {
    fs.writeFileSync(file, `# ${title}\n\n## ${date}\n\n${entry}`);
    return;
  }
  if (new RegExp(`^## ${escapeRegExp(date)}\\s*$`, "m").test(text)) {
    const separator = text.endsWith("\n") ? "" : "\n";
    fs.writeFileSync(file, `${text}${separator}${entry}`);
    return;
  }
  const separator = text.endsWith("\n") ? "" : "\n";
  fs.writeFileSync(file, `${text}${separator}\n## ${date}\n\n${entry}`);
}

function normalizeTag(value) {
  const text = String(value || "").trim();
  if (!text) return "#未分类";
  return text.startsWith("#") ? text : `#${text}`;
}

function normalizeMaturity(value) {
  const text = String(value || "").trim();
  return MATURITIES.has(text) ? text : "raw";
}

function firstLine(value) {
  const text = String(value || "").trim().split(/\r?\n/)[0] || "未命名条目";
  return text.length > 42 ? `${text.slice(0, 42)}...` : text;
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
