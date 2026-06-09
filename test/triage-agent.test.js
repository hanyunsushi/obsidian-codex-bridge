import test from "node:test";
import assert from "node:assert/strict";
import {
  buildKnowledgeTriageSkillContext,
  buildTriageAgentQuestion,
  normalizeTriageAgentDecision,
  parseTriageAgentDecision,
} from "../src/core/triage-agent.js";

test("triage agent prompt creates an independent Knowledge Triage task with knowledge-triage loaded", () => {
  const prompt = buildTriageAgentQuestion({
    input: "记录：客户问到新沙付款口径时先核对合同条款。",
    scope: { id: "xinsha", label: "福投新沙" },
    user: { loginName: "user@example.com" },
    isAdmin: false,
  });

  assert.match(prompt, /Knowledge Triage/);
  assert.match(prompt, /独立会话/);
  assert.match(prompt, /knowledge-triage skill/);
  assert.match(prompt, /inbox-first/);
  assert.match(prompt, /普通用户/);
  assert.match(prompt, /只返回一个 JSON 对象/);
  assert.doesNotMatch(prompt, /Hermes/i);
});

test("triage agent builds a real knowledge-triage skill context for codex-ai-agent", () => {
  const skill = buildKnowledgeTriageSkillContext();

  assert.equal(skill.kind, "skill");
  assert.equal(skill.label, "knowledge-triage");
  assert.match(skill.path, /knowledge-triage\/SKILL\.md$/);
  assert.match(skill.text, /Knowledge Triage/);
  assert.match(skill.text, /Never promote inbox material/);
});

test("triage agent parser accepts JSON decisions from model answers", () => {
  const decision = parseTriageAgentDecision(`{
    "reply": "这条可以写入。",
    "shouldWrite": true,
    "content": "客户付款口径先核对合同条款。",
    "usage": "客服问答",
    "tag": "#客服",
    "maturity": "observed",
    "source": "Knowledge Triage"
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
    source: "Knowledge Triage",
  });

  assert.deepEqual(normalized, {
    reply: "已整理为收件箱条目。",
    shouldWrite: true,
    content: "客户付款口径先核对合同条款。",
    usage: "客服问答",
    tag: "#客服",
    maturity: "verified",
    source: "Knowledge Triage",
  });
});

test("triage agent normalizer does not write when Knowledge Triage asks for clarification", () => {
  const normalized = normalizeTriageAgentDecision({
    decision: {
      reply: "这条信息缺少来源和适用场景，请补充。",
      shouldWrite: false,
    },
    input: "记一下这个",
    source: "Knowledge Triage",
  });

  assert.equal(normalized.shouldWrite, false);
  assert.equal(normalized.content, "");
});
