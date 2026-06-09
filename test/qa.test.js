import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DEFAULT_SETTINGS } from "../src/core/config.js";
import { appendQaRecord, appendRiskReview } from "../src/core/qa.js";
import { appendTriageInbox, appendTriagePromotion } from "../src/core/triage.js";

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
