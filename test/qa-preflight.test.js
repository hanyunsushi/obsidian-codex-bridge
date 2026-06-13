import test from "node:test";
import assert from "node:assert/strict";
import {
  buildKnowledgeWritePreflightQuestion,
  buildQaPreflightQuestion,
  normalizeQaPreflightDecision,
  parseQaPreflightDecision,
} from "../src/core/qa-preflight.js";

test("qa preflight prompt asks the agent to check duplicates and conflicts in the selected scope", () => {
  const question = buildQaPreflightQuestion({
    scope: { id: "xinsha", label: "新沙营销知识库" },
    message: {
      question: "开票地址是什么？",
      answer: "应使用合同台账中的最新地址。",
      sources: [],
    },
    context: [
      { path: "新沙营销知识库/00-inbox/a.md", excerpt: "旧地址已过期。" },
    ],
  });

  assert.match(question, /重复/);
  assert.match(question, /冲突/);
  assert.match(question, /当前知识范围：新沙营销知识库/);
  assert.match(question, /只返回一个 JSON 对象/);
});

test("knowledge write preflight also supports KT inbox candidates", () => {
  const question = buildKnowledgeWritePreflightQuestion({
    scope: { id: "xinsha", label: "新沙营销知识库" },
    candidate: {
      type: "knowledge-triage",
      content: "客户问到旧开票地址时，必须先核查是否标记为过期。",
      usage: "后续开票信息问答",
      tag: "#开票信息",
      maturity: "observed",
    },
    context: [
      { path: "新沙营销知识库/00-inbox/新沙营销琐碎信息收件箱-001.md", excerpt: "过期老地址不可作为当前信息。" },
    ],
  });

  assert.match(question, /知识写入前的重复和冲突检查/);
  assert.match(question, /knowledge-triage/);
  assert.match(question, /客户问到旧开票地址/);
  assert.match(question, /重复/);
  assert.match(question, /冲突/);
  assert.match(question, /只返回一个 JSON 对象/);
});

test("qa preflight parser and normalizer block duplicate and conflict decisions", () => {
  const duplicate = normalizeQaPreflightDecision(parseQaPreflightDecision(`{
    "decision": "duplicate",
    "reason": "现有 00-qa 已有同义问答。",
    "matches": ["00-qa/知识库问答沉淀-001.md"]
  }`));
  const conflict = normalizeQaPreflightDecision(parseQaPreflightDecision(`{
    "decision": "conflict",
    "reason": "候选答案与现有制度口径不一致。",
    "matches": ["制度/采购.md"]
  }`));
  const allow = normalizeQaPreflightDecision(parseQaPreflightDecision(`{
    "decision": "allow",
    "reason": "没有发现重复或冲突。",
    "matches": []
  }`));

  assert.deepEqual(duplicate, {
    decision: "duplicate",
    canWrite: false,
    reason: "现有 00-qa 已有同义问答。",
    matches: ["00-qa/知识库问答沉淀-001.md"],
  });
  assert.equal(conflict.canWrite, false);
  assert.equal(conflict.decision, "conflict");
  assert.equal(allow.canWrite, true);
  assert.equal(allow.decision, "allow");
});
