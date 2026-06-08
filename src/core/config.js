export const DEFAULT_SETTINGS = {
  appName: "Obsidian Codex Bridge",
  server: {
    enabled: true,
    host: "127.0.0.1",
    port: 43110,
    token: "",
  },
  agent: {
    pluginId: "codex-ai-agent",
  },
  sub2: {
    baseUrl: "http://127.0.0.1:8080/api/v1",
    frontendUrl: "http://127.0.0.1:8080",
  },
  retrieval: {
    maxFiles: 8,
    maxCharsPerFile: 5000,
    maxTotalChars: 28000,
  },
  qa: {
    minStars: 4,
    minComplexity: 0.55,
    maxQaFileBytes: 4 * 1024 * 1024,
    folderName: "00-qa",
    filePrefix: "知识库问答沉淀",
  },
  trust: {
    initial: 1,
    min: 0.2,
    outlierDelta: 2,
    outlierPenalty: 0.08,
    recoveryReward: 0.02,
  },
  scopes: [
    {
      id: "xinsha",
      label: "福投新沙",
      path: "新沙营销知识库",
      description: "仅允许检索和写回新沙营销知识库。",
    },
    {
      id: "personal",
      label: "个人知识库",
      path: ".",
      description: "允许检索整个 Obsidian vault。",
    },
  ],
};

export function createDefaultState() {
  return {
    users: {},
    sessions: {},
    messages: {},
    qaRecords: {},
    userPermissions: {},
  };
}

export function mergeSettings(overrides = {}) {
  const { codex: _deprecatedCodex, ...activeOverrides } = overrides;
  return {
    ...DEFAULT_SETTINGS,
    ...activeOverrides,
    server: { ...DEFAULT_SETTINGS.server, ...(activeOverrides.server || {}) },
    agent: { ...DEFAULT_SETTINGS.agent, ...(activeOverrides.agent || {}) },
    sub2: { ...DEFAULT_SETTINGS.sub2, ...(activeOverrides.sub2 || {}) },
    retrieval: { ...DEFAULT_SETTINGS.retrieval, ...(activeOverrides.retrieval || {}) },
    qa: { ...DEFAULT_SETTINGS.qa, ...(activeOverrides.qa || {}) },
    trust: { ...DEFAULT_SETTINGS.trust, ...(activeOverrides.trust || {}) },
    scopes: Array.isArray(activeOverrides.scopes) ? activeOverrides.scopes : DEFAULT_SETTINGS.scopes,
  };
}

export function mergePluginData(data = {}) {
  return {
    settings: mergeSettings(data.settings || {}),
    state: {
      ...createDefaultState(),
      ...(data.state || {}),
      users: { ...(data.state?.users || {}) },
      sessions: { ...(data.state?.sessions || {}) },
      messages: { ...(data.state?.messages || {}) },
      qaRecords: { ...(data.state?.qaRecords || {}) },
      userPermissions: { ...(data.state?.userPermissions || {}) },
    },
  };
}
