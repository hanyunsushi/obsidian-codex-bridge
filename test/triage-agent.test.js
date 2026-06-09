import test from "node:test";
import assert from "node:assert/strict";
import {
  buildTriageAgentQuestion,
  normalizeTriageAgentDecision,
  parseTriageAgentDecision,
} from "../src/core/triage-agent.js";

test("triage agent prompt gives Hermes an independent knowledge-triage identity", () => {
  const prompt = buildTriageAgentQuestion({
    input: "记录：客户问到新沙付款口径时先核对合同条款。",
    scope: { id: "xinsha", label: "福投新沙" },
    user: { loginName: "user@example.com" },
    isAdmin: false,
  });

  assert.match(prompt, /你是 Hermes/);
  assert.match(prompt, /独立的 Obsidian 知识分诊 agent/);
  assert.match(prompt, /inbox-first/);
  assert.match(prompt, /普通用户/);
  assert.match(prompt, /只返回一个 JSON 对象/);
});

test("triage agent parser accepts JSON decisions from model answers", () => {
  const decision = parseTriageAgentDecision(`{
    "reply": "这条可以写入。",
    "shouldWrite": true,
    "content": "客户付款口径先核对合同条款。",
    "usage": "客服问答",
    "tag": "#客服",
    "maturity": "observed",
    "source": "Hermes triage"
  }`);

  assert.equal(decision.shouldWrite, true);
  assert.equal(decision.tag, "#客服");
});

test("triage agent normalizer turns valid decisions into inbox input", () => {
  const normalized = normalizeTriageAgentDecision({
    decision: {
      reply: "已整理为收件箱条目。",
      shouldWrite: true,
      content: "客户付款口径先核对合同条款。",
      usage: "客服问答",
      tag: "客服",
      maturity: "verified",
    },
    input: "原始输入",
    source: "Hermes triage",
  });

  assert.deepEqual(normalized, {
    reply: "已整理为收件箱条目。",
    shouldWrite: true,
    content: "客户付款口径先核对合同条款。",
    usage: "客服问答",
    tag: "#客服",
    maturity: "verified",
    source: "Hermes triage",
  });
});

test("triage agent normalizer does not write when Hermes asks for clarification", () => {
  const normalized = normalizeTriageAgentDecision({
    decision: {
      reply: "这条信息缺少来源和适用场景，请补充。",
      shouldWrite: false,
    },
    input: "记一下这个",
    source: "Hermes triage",
  });

  assert.equal(normalized.shouldWrite, false);
  assert.equal(normalized.content, "");
});
