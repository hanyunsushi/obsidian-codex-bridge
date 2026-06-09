import fs from "node:fs";
import path from "node:path";
import { isInside, vaultRelative } from "./scope.js";

const MATURITIES = new Set(["raw", "observed", "verified"]);

export function normalizeTriageInput(input = {}, settings = {}) {
  const content = String(input.content || "").trim();
  if (!content) throw Object.assign(new Error("Triage content is required."), { status: 400 });
  return {
    content,
    usage: String(input.usage || "").trim() || "待补充",
    source: String(input.source || "").trim() || "Bridge triage agent",
    tag: normalizeTag(input.tag || settings.triage?.defaultTag || "#未分类"),
    maturity: normalizeMaturity(input.maturity || settings.triage?.defaultMaturity),
  };
}

export function appendTriageInbox({ scope, settings, record }) {
  const triageSettings = settings.triage || {};
  const folderName = triageSettings.folderName || "00-inbox";
  const prefix = triageSettings.scopeFilePrefixes?.[scope.id] || triageSettings.filePrefix || "知识库琐碎信息收件箱";
  const inboxDir = path.join(scope.scopeRoot, folderName);
  fs.mkdirSync(inboxDir, { recursive: true });
  const file = nextNumberedFile(inboxDir, prefix, triageSettings.maxInboxFileBytes || 4 * 1024 * 1024);
  const date = new Date().toISOString().slice(0, 10);
  const entry = [
    `- [ ] ${record.tag || "#未分类"} 成熟度: ${record.maturity || "raw"}`,
    `  内容：${record.content}`,
    `  可能用途：${record.usage || "待补充"}`,
    `  来源：${record.source || "Bridge triage agent"}`,
    `  triage_id：${record.id}`,
    "",
  ].join("\n");
  appendUnderDateHeading(file, prefix, date, entry);
  return file;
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
