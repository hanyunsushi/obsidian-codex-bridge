import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DEFAULT_SETTINGS } from "../src/core/config.js";
import { appendQaRecord, appendRiskReview } from "../src/core/qa.js";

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
