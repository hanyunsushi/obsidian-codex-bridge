import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DEFAULT_SETTINGS } from "../src/core/config.js";
import { appendQaRecord, appendRiskReview } from "../src/core/qa.js";
import { appendTriageInbox, appendTriagePromotion } from "../src/core/triage.js";
import * as triage from "../src/core/triage.js";

test("appendQaRecord writes to a scoped 00-qa markdown file", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-qa-"));
  const scopeRoot = path.join(root, "新沙营销知识库");
  fs.mkdirSync(scopeRoot);
  const file = appendQaRecord({
    scope: { id: "xinsha", scopeRoot },
    settings: DEFAULT_SETTINGS,
    record: {
      id: "qa_1",
      question: "这个流程怎么走？",
      answer: "根据制度应先审批再执行。",
      stars: 5,
      complexity: 0.7,
      averageRating: 5,
      userTrust: 1,
      sources: ["新沙营销知识库/a.md"],
    },
  });

  assert.equal(path.basename(file), "知识库问答沉淀-001.md");
  const text = fs.readFileSync(file, "utf8");
  assert.match(text, /qa_1/);
  assert.match(text, /这个流程怎么走/);
});

test("appendRiskReview records a rating drop warning", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-risk-"));
  fs.mkdirSync(path.join(root, "00-qa"));
  const file = appendRiskReview({
    scope: { id: "personal", scopeRoot: root },
    settings: DEFAULT_SETTINGS,
    reason: "average rating dropped below 4",
    record: {
      id: "qa_2",
      question: "风险问题",
      answer: "旧答案",
    },
  });

  const text = fs.readFileSync(file, "utf8");
  assert.match(text, /rating_dropped/);
  assert.match(text, /后续复用此答案时必须提示用户/);
});

test("appendTriageInbox writes knowledge-triage entries to the scoped inbox", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-triage-"));
  const scopeRoot = path.join(root, "新沙营销知识库");
  fs.mkdirSync(scopeRoot);
  const file = appendTriageInbox({
    scope: { id: "xinsha", vaultRoot: root, scopeRoot },
    settings: DEFAULT_SETTINGS,
    record: {
      id: "triage_1",
      content: "开票地址以最新合同台账为准。",
      usage: "后续回答开票问题时核查。",
      source: "用户补充",
      tag: "#开票信息",
      maturity: "observed",
    },
  });

  assert.equal(path.basename(file), "新沙营销琐碎信息收件箱-001.md");
  const text = fs.readFileSync(file, "utf8");
  assert.match(text, /^## \d{4}-\d{2}-\d{2}$/m);
  assert.match(text, /- \[ \] #开票信息 成熟度: observed/);
  assert.match(text, /内容：开票地址以最新合同台账为准。/);
  assert.match(text, /triage_id：triage_1/);
});

test("appendTriageInbox marks QA-sourced knowledge-triage entries", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-triage-qa-"));
  const scopeRoot = path.join(root, "新沙营销知识库");
  fs.mkdirSync(scopeRoot);
  const file = appendTriageInbox({
    scope: { id: "xinsha", vaultRoot: root, scopeRoot },
    settings: DEFAULT_SETTINGS,
    record: {
      id: "triage_qa_1",
      sourceType: "qa",
      sourceMessageId: "msg_qa_1",
      content: "Q: 如何判断采购流程？\n\nA: 先按金额和采购类型判断。",
      usage: "后续回答同类制度问题时复用。",
      source: "QA 确认：user@example.com",
      tag: "#问答沉淀",
      maturity: "observed",
    },
  });

  const text = fs.readFileSync(file, "utf8");
  assert.match(text, /来源类型：qa/);
  assert.match(text, /source_message_id：msg_qa_1/);
  assert.match(text, /Q: 如何判断采购流程/);
  assert.match(text, /triage_id：triage_qa_1/);
});

test("appendTriageInbox rotates the active inbox after 4MB style size limits", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-triage-rotate-"));
  const scopeRoot = path.join(root, "新沙营销知识库");
  const inbox = path.join(scopeRoot, "00-inbox");
  fs.mkdirSync(inbox, { recursive: true });
  fs.writeFileSync(path.join(inbox, "新沙营销琐碎信息收件箱-001.md"), "x".repeat(32));
  const settings = {
    ...DEFAULT_SETTINGS,
    triage: { ...DEFAULT_SETTINGS.triage, maxInboxFileBytes: 16 },
  };

  const file = appendTriageInbox({
    scope: { id: "xinsha", vaultRoot: root, scopeRoot },
    settings,
    record: {
      id: "triage_2",
      content: "新条目",
      usage: "待核查",
      source: "测试",
      tag: "#未分类",
      maturity: "raw",
    },
  });

  assert.equal(path.basename(file), "新沙营销琐碎信息收件箱-002.md");
});

test("appendTriagePromotion appends confirmed promotion content only inside the scope", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-triage-promote-"));
  const scopeRoot = path.join(root, "新沙营销知识库");
  fs.mkdirSync(scopeRoot, { recursive: true });

  const file = appendTriagePromotion({
    scope: { id: "xinsha", vaultRoot: root, scopeRoot },
    targetPath: "正式文档.md",
    adminUser: { loginName: "admin@local" },
    record: {
      id: "triage_3",
      content: "经核查后的正式信息。",
      usage: "用于制度回答",
      source: "管理员确认",
      tag: "#制度",
      maturity: "verified",
    },
  });

  assert.equal(path.basename(file), "正式文档.md");
  const text = fs.readFileSync(file, "utf8");
  assert.match(text, /Triage 晋升/);
  assert.match(text, /confirmed_by: admin@local/);
  assert.throws(() => appendTriagePromotion({
    scope: { id: "xinsha", vaultRoot: root, scopeRoot },
    targetPath: "../逃逸.md",
    adminUser: { loginName: "admin@local" },
    record: { id: "bad", content: "bad" },
  }), /escapes/);
});

test("removeTriageInboxEntry deletes only the promoted inbox item", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-triage-remove-"));
  const scopeRoot = path.join(root, "新沙营销知识库");
  fs.mkdirSync(scopeRoot);
  const first = {
    id: "triage_remove_1",
    content: "待晋升的条目。",
    usage: "正式文档复用",
    source: "测试",
    tag: "#制度",
    maturity: "verified",
  };
  const second = {
    id: "triage_remove_2",
    content: "仍留在 inbox 的条目。",
    usage: "继续观察",
    source: "测试",
    tag: "#线索",
    maturity: "raw",
  };
  const firstFile = appendTriageInbox({
    scope: { id: "xinsha", vaultRoot: root, scopeRoot },
    settings: DEFAULT_SETTINGS,
    record: first,
  });
  const secondFile = appendTriageInbox({
    scope: { id: "xinsha", vaultRoot: root, scopeRoot },
    settings: DEFAULT_SETTINGS,
    record: second,
  });

  assert.equal(firstFile, secondFile);
  const result = triage.removeTriageInboxEntry({ record: { ...first, inboxFile: firstFile } });

  assert.equal(result.removed, true);
  assert.equal(result.file, firstFile);
  const text = fs.readFileSync(firstFile, "utf8");
  assert.doesNotMatch(text, /triage_id：triage_remove_1/);
  assert.doesNotMatch(text, /待晋升的条目。/);
  assert.match(text, /triage_id：triage_remove_2/);
  assert.match(text, /仍留在 inbox 的条目。/);
});

test("removeTriageInboxEntry deletes a later inbox item without clearing earlier entries", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-triage-remove-later-"));
  const scopeRoot = path.join(root, "新沙营销知识库");
  fs.mkdirSync(scopeRoot);
  const records = [
    { id: "triage_later_1", content: "第一条应保留。", usage: "保留", source: "测试", tag: "#一", maturity: "raw" },
    { id: "triage_later_2", content: "第二条要删除。", usage: "删除", source: "测试", tag: "#二", maturity: "raw" },
    { id: "triage_later_3", content: "第三条应保留。", usage: "保留", source: "测试", tag: "#三", maturity: "raw" },
  ];
  let inboxFile = "";
  for (const record of records) {
    inboxFile = appendTriageInbox({
      scope: { id: "xinsha", vaultRoot: root, scopeRoot },
      settings: DEFAULT_SETTINGS,
      record,
    });
  }

  const result = triage.removeTriageInboxEntry({ record: { ...records[1], inboxFile } });

  assert.equal(result.removed, true);
  const text = fs.readFileSync(inboxFile, "utf8");
  assert.match(text, /triage_id：triage_later_1/);
  assert.match(text, /第一条应保留。/);
  assert.doesNotMatch(text, /triage_id：triage_later_2/);
  assert.doesNotMatch(text, /第二条要删除。/);
  assert.match(text, /triage_id：triage_later_3/);
  assert.match(text, /第三条应保留。/);
});

test("removeTriageInboxEntry matches the exact triage id and keeps similarly prefixed entries", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-triage-remove-exact-"));
  const scopeRoot = path.join(root, "新沙营销知识库");
  fs.mkdirSync(scopeRoot);
  const records = [
    { id: "triage_prefix", content: "目标条目。", usage: "删除", source: "测试", tag: "#目标", maturity: "raw" },
    { id: "triage_prefix_extra", content: "相似 ID 条目应保留。", usage: "保留", source: "测试", tag: "#相似", maturity: "raw" },
  ];
  let inboxFile = "";
  for (const record of records) {
    inboxFile = appendTriageInbox({
      scope: { id: "xinsha", vaultRoot: root, scopeRoot },
      settings: DEFAULT_SETTINGS,
      record,
    });
  }

  const result = triage.removeTriageInboxEntry({ record: { ...records[0], inboxFile } });

  assert.equal(result.removed, true);
  const text = fs.readFileSync(inboxFile, "utf8");
  assert.doesNotMatch(text, /triage_id：triage_prefix$/m);
  assert.doesNotMatch(text, /目标条目。/);
  assert.match(text, /triage_id：triage_prefix_extra/);
  assert.match(text, /相似 ID 条目应保留。/);
});

test("removeTriageInboxEntry deletes the last item under one date without crossing into the next date", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-triage-remove-boundary-"));
  const file = path.join(root, "inbox.md");
  fs.writeFileSync(file, [
    "# 收件箱",
    "",
    "## 2026-06-11",
    "- [ ] #旧 成熟度: raw",
    "  内容：旧日期要删除。",
    "  triage_id：triage_old",
    "",
    "## 2026-06-12",
    "- [ ] #新 成熟度: raw",
    "  内容：新日期必须保留。",
    "  triage_id：triage_new",
    "",
  ].join("\n"));

  const result = triage.removeTriageInboxEntry({ record: { id: "triage_old", inboxFile: file } });

  assert.equal(result.removed, true);
  const text = fs.readFileSync(file, "utf8");
  assert.match(text, /## 2026-06-11/);
  assert.doesNotMatch(text, /triage_id：triage_old/);
  assert.doesNotMatch(text, /旧日期要删除。/);
  assert.match(text, /## 2026-06-12/);
  assert.match(text, /triage_id：triage_new/);
  assert.match(text, /新日期必须保留。/);
});
