import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DEFAULT_SETTINGS, mergeSettings } from "../src/core/config.js";
import { computeComplexity, isQaEligible } from "../src/core/complexity.js";
import { buildQaSuggestion, isKnowledgeGapMessage } from "../src/core/qa-suggestion.js";
import { resolveScope } from "../src/core/scope.js";
import { listUserThreads } from "../src/core/history.js";
import { recordUserRating, weightedAverage } from "../src/core/trust.js";
import { searchMarkdownScope } from "../src/core/search.js";

test("resolveScope rejects paths that escape the vault", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-scope-"));
  const settings = mergeSettings({ scopes: [{ id: "bad", label: "Bad", path: "../outside" }] });

  assert.throws(() => resolveScope(settings, "bad", root), /escapes vault root/);
});

test("mergeSettings drops deprecated direct Codex runtime settings", () => {
  const settings = mergeSettings({
    codex: { provider: "codex", bin: "/tmp/codex" },
    agent: { pluginId: "codex-ai-agent" },
  });

  assert.equal(Object.hasOwn(settings, "codex"), false);
  assert.equal(settings.agent.pluginId, "codex-ai-agent");
});

test("resolveScope accepts a subfolder under the vault", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-scope-"));
  const settings = mergeSettings({ scopes: [{ id: "xinsha", label: "新沙", path: "新沙营销知识库" }] });
  const scope = resolveScope(settings, "xinsha", root);

  assert.equal(scope.scopeRoot, path.join(root, "新沙营销知识库"));
});

test("searchMarkdownScope ranks matching Markdown in the selected scope", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-search-"));
  const scopeRoot = path.join(root, "新沙营销知识库");
  fs.mkdirSync(scopeRoot);
  fs.writeFileSync(path.join(scopeRoot, "a.md"), "审批流程需要先提交申请再复核。");
  fs.writeFileSync(path.join(scopeRoot, "b.md"), "无关内容。");
  const settings = mergeSettings({ retrieval: { maxFiles: 3, maxCharsPerFile: 1000, maxTotalChars: 2000 } });
  const scope = { id: "xinsha", label: "新沙", path: "新沙营销知识库", vaultRoot: root, scopeRoot };

  const result = searchMarkdownScope({ scope, question: "审批流程怎么走", settings });

  assert.equal(result.length, 1);
  assert.equal(result[0].path, "新沙营销知识库/a.md");
});

test("complex multi-source answers become eligible for QA capture", () => {
  const settings = DEFAULT_SETTINGS;
  const complexity = computeComplexity({
    question: "请结合制度说明这个审批流程应该怎么判断风险并给出处理方案？",
    answer: "这是一个需要综合多个制度条款的回答。".repeat(40),
    sources: ["a.md", "b.md"],
  });

  assert.ok(complexity >= 0.55);
  assert.equal(isQaEligible({ stars: 4, complexity, settings }), true);
});

test("short factual answers do not become QA even with high rating", () => {
  const settings = DEFAULT_SETTINGS;
  const complexity = computeComplexity({
    question: "电话多少？",
    answer: "0755-82848112",
    sources: ["a.md"],
  });

  assert.ok(complexity < 0.55);
  assert.equal(isQaEligible({ stars: 5, complexity, settings }), false);
});

test("QA suggestions appear for substantive unrated knowledge-gap answers", () => {
  const eligibleGap = {
    question: "这个流程怎么走？",
    answer: "需要按制度先判断采购类型，再确认金额阈值和审批路径。",
    sources: [],
    complexity: 0,
    qaFile: null,
  };
  const sourcedAnswer = {
    sources: ["新沙营销知识库/a.md"],
    complexity: 0.72,
    qaFile: null,
  };

  assert.equal(isKnowledgeGapMessage(eligibleGap), true);
  assert.equal(isKnowledgeGapMessage(sourcedAnswer), false);
  assert.deepEqual(buildQaSuggestion({ message: eligibleGap }), {
    knowledgeGap: true,
    canConfirm: true,
    dismissed: false,
    reason: "knowledge_gap",
  });
  assert.equal(buildQaSuggestion({ message: sourcedAnswer }).canConfirm, false);
  assert.equal(buildQaSuggestion({ message: { ...eligibleGap, qaFile: "00-qa/a.md" } }).canConfirm, false);
  assert.deepEqual(buildQaSuggestion({ message: { ...eligibleGap, qaDismissed: true } }), {
    knowledgeGap: true,
    canConfirm: false,
    dismissed: true,
    reason: "knowledge_gap",
  });
});

test("QA suggestions reject greetings and low-information chat", () => {
  const greeting = {
    question: "你好",
    answer: "你好，有什么可以帮你？",
    sources: [],
    qaFile: null,
  };
  const emptyAnswer = {
    question: "这个流程怎么走？",
    answer: "不知道。",
    sources: [],
    qaFile: null,
  };

  assert.equal(isKnowledgeGapMessage(greeting), true);
  assert.deepEqual(buildQaSuggestion({ message: greeting }), {
    knowledgeGap: true,
    canConfirm: false,
    dismissed: false,
    reason: "not_substantive",
  });
  assert.equal(buildQaSuggestion({ message: emptyAnswer }).canConfirm, false);
});

test("user trust drops when ratings are repeatedly far from the weighted average", () => {
  const settings = DEFAULT_SETTINGS;
  const state = { users: {} };
  recordUserRating(state, { userId: "u1", stars: 1, comparisonAverage: 5 }, settings);
  recordUserRating(state, { userId: "u1", stars: 1, comparisonAverage: 5 }, settings);
  recordUserRating(state, { userId: "u1", stars: 1, comparisonAverage: 5 }, settings);

  assert.ok(state.users.u1.trust < 1);
  assert.equal(state.users.u1.outliers, 3);
});

test("weightedAverage respects rating weights", () => {
  assert.equal(
    weightedAverage([
      { stars: 5, weight: 1 },
      { stars: 1, weight: 0.25 },
    ]),
    4.2,
  );
});

test("listUserThreads sorts pinned conversations before recently updated unpinned ones", () => {
  const user = { id: "u1" };
  const settings = mergeSettings({ scopes: [{ id: "xinsha", label: "新沙", path: "新沙营销知识库" }] });
  const state = {
    users: { u1: user },
    userPermissions: {},
    historyPins: {
      u1: { thread_old: "2026-06-12T10:00:00.000Z" },
    },
    messages: {
      old: {
        id: "old",
        threadId: "thread_old",
        userId: "u1",
        scopeId: "xinsha",
        question: "旧置顶",
        answer: "旧回答",
        createdAt: "2026-06-10T10:00:00.000Z",
      },
      fresh: {
        id: "fresh",
        threadId: "thread_fresh",
        userId: "u1",
        scopeId: "xinsha",
        question: "新未置顶",
        answer: "新回答",
        createdAt: "2026-06-12T09:00:00.000Z",
      },
    },
  };

  const threads = listUserThreads({ state, settings, user });

  assert.equal(threads[0].id, "thread_old");
  assert.equal(threads[0].pinned, true);
  assert.equal(threads[0].pinnedAt, "2026-06-12T10:00:00.000Z");
  assert.equal(threads[1].id, "thread_fresh");
  assert.equal(threads[1].pinned, false);
});
