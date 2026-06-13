import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { askWithCodexAgent, getCodexAgentPlugin } from "../src/core/codex-agent.js";

test("getCodexAgentPlugin reads the installed codex-ai-agent plugin instance", () => {
  const plugin = { bridgeAsk() {} };
  const app = { plugins: { plugins: { "codex-ai-agent": plugin } } };

  assert.equal(getCodexAgentPlugin(app), plugin);
});

test("askWithCodexAgent delegates to codex-ai-agent bridgeAsk", async () => {
  const calls = [];
  const plugin = {
    async bridgeAsk(request) {
      calls.push(request);
      request.onEvent({ type: "message_delta", delta: "回答" });
      return { answer: "回答", sources: ["新沙营销知识库/a.md"], provider: "codex-ai-agent" };
    },
  };
  const app = { plugins: { plugins: { "codex-ai-agent": plugin } } };
  const events = [];

  const result = await askWithCodexAgent({
    app,
    settings: { agent: { pluginId: "codex-ai-agent" } },
    scope: { id: "xinsha", label: "新沙", path: "新沙营销知识库", scopeRoot: "/vault/新沙营销知识库" },
    question: "问题",
    context: [{ path: "新沙营销知识库/a.md", excerpt: "内容" }],
    onEvent: (event) => events.push(event),
  });

  assert.equal(calls.length, 1);
  assert.equal(calls[0].question, "问题");
  assert.equal(calls[0].context[0].path, "新沙营销知识库/a.md");
  assert.equal(result.answer, "回答");
  assert.equal(result.provider, "codex-ai-agent");
  assert.equal(events[0].delta, "回答");
});

test("askWithCodexAgent forwards skill context without treating it as a source", async () => {
  const calls = [];
  const plugin = {
    async bridgeAsk(request) {
      calls.push(request);
      return { answer: "分诊结果" };
    },
  };
  const app = { plugins: { plugins: { "codex-ai-agent": plugin } } };

  const result = await askWithCodexAgent({
    app,
    settings: { agent: { pluginId: "codex-ai-agent" } },
    scope: { id: "xinsha", label: "新沙", path: "新沙营销知识库", scopeRoot: "/vault/新沙营销知识库" },
    question: "记录这条信息",
    context: [
      { kind: "skill", label: "knowledge-triage", path: "/Users/hinaw/.codex/skills/knowledge-triage/SKILL.md", text: "Knowledge Triage" },
      { path: "新沙营销知识库/a.md", excerpt: "内容" },
    ],
  });

  assert.equal(calls.length, 1);
  assert.equal(calls[0].context[0].kind, "skill");
  assert.equal(calls[0].context[0].label, "knowledge-triage");
  assert.deepEqual(result.sources, []);
});

test("askWithCodexAgent derives sources from cited answer files instead of every retrieved context file", async () => {
  const plugin = {
    async bridgeAsk() {
      return {
        answer: [
          "只依据其中一个文件作答。",
          "",
          "依据文件列表：",
          "- 新沙营销知识库/a.md",
        ].join("\n"),
      };
    },
  };
  const app = { plugins: { plugins: { "codex-ai-agent": plugin } } };

  const result = await askWithCodexAgent({
    app,
    settings: { agent: { pluginId: "codex-ai-agent" } },
    scope: { id: "xinsha", label: "新沙", path: "新沙营销知识库", scopeRoot: "/vault/新沙营销知识库" },
    question: "问题",
    context: [
      { path: "新沙营销知识库/a.md", excerpt: "使用" },
      { path: "新沙营销知识库/b.md", excerpt: "未使用" },
    ],
  });

  assert.deepEqual(result.sources, ["新沙营销知识库/a.md"]);
});

test("askWithCodexAgent fails when codex-ai-agent has no bridgeAsk API", async () => {
  const app = { plugins: { plugins: { "codex-ai-agent": {} } } };

  await assert.rejects(
    () => askWithCodexAgent({
      app,
      settings: { agent: { pluginId: "codex-ai-agent" } },
      scope: { id: "xinsha" },
      question: "问题",
      context: [],
    }),
    /bridgeAsk API is not available/,
  );
});

test("bridge plugin does not keep a direct Codex spawn path", () => {
  const root = path.join(import.meta.dirname, "..");
  const main = fs.readFileSync(path.join(root, "src/main.js"), "utf8");
  const coreFiles = fs.readdirSync(path.join(root, "src/core"))
    .filter((name) => name.endsWith(".js"))
    .map((name) => [name, fs.readFileSync(path.join(root, "src/core", name), "utf8")]);

  assert.match(main, /askWithCodexAgent/);
  assert.doesNotMatch(main, /askWithProvider|\.\/core\/codex\.js/);
  for (const [name, source] of coreFiles) {
    assert.doesNotMatch(source, /node:child_process|child_process|spawn\(/, `${name} must not spawn Codex directly`);
  }
});

test("codex-ai-agent patch prompt supports requested skill context", () => {
  const root = path.join(import.meta.dirname, "..");
  const script = fs.readFileSync(path.join(root, "scripts/patch-codex-ai-agent.mjs"), "utf8");

  assert.match(script, /kind === "skill"/);
  assert.match(script, /\[Requested Codex skill: /);
  assert.match(script, /skillText/);
  assert.match(script, /sourceItems/);
});
