const DEFAULT_CODEX_AGENT_PLUGIN_ID = "codex-ai-agent";

export function getCodexAgentPlugin(app, pluginId = DEFAULT_CODEX_AGENT_PLUGIN_ID) {
  return app?.plugins?.plugins?.[pluginId] || null;
}

export async function askWithCodexAgent({ app, settings, scope, question, context, onEvent, signal }) {
  const pluginId = settings?.agent?.pluginId || DEFAULT_CODEX_AGENT_PLUGIN_ID;
  const plugin = getCodexAgentPlugin(app, pluginId);
  if (!plugin) {
    throw new Error(`Obsidian plugin ${pluginId} is not enabled.`);
  }
  if (typeof plugin.bridgeAsk !== "function") {
    throw new Error(`${pluginId} bridgeAsk API is not available. Patch or reload codex-ai-agent first.`);
  }

  const contextItems = Array.isArray(context) ? context : [];
  const sourcePaths = contextItems
    .filter((item) => item?.kind !== "skill")
    .map((item) => item?.path)
    .filter(Boolean);

  const result = await plugin.bridgeAsk({
    question,
    scope,
    context: contextItems,
    onEvent,
    signal,
  });

  return {
    answer: String(result?.answer || "").trim() || "知识库中未找到充分依据。",
    sources: Array.isArray(result?.sources) ? result.sources : sourcePaths,
    provider: "codex-ai-agent",
  };
}
