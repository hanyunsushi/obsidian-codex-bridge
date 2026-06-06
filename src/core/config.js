export const DEFAULT_SETTINGS = {
  appName: "Obsidian Codex Bridge",
  server: {
    enabled: true,
    host: "127.0.0.1",
    port: 43110,
    token: "",
  },
  codex: {
    provider: "codex",
    bin: "/Applications/Codex.app/Contents/Resources/codex",
    model: "gpt-5.5",
    reasoningEffort: "medium",
    timeoutMs: 180000,
    extraPath: "",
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
    messages: {},
    qaRecords: {},
  };
}

export function mergeSettings(overrides = {}) {
  return {
    ...DEFAULT_SETTINGS,
    ...overrides,
    server: { ...DEFAULT_SETTINGS.server, ...(overrides.server || {}) },
    codex: { ...DEFAULT_SETTINGS.codex, ...(overrides.codex || {}) },
    retrieval: { ...DEFAULT_SETTINGS.retrieval, ...(overrides.retrieval || {}) },
    qa: { ...DEFAULT_SETTINGS.qa, ...(overrides.qa || {}) },
    trust: { ...DEFAULT_SETTINGS.trust, ...(overrides.trust || {}) },
    scopes: Array.isArray(overrides.scopes) ? overrides.scopes : DEFAULT_SETTINGS.scopes,
  };
}

export function mergePluginData(data = {}) {
  return {
    settings: mergeSettings(data.settings || {}),
    state: {
      ...createDefaultState(),
      ...(data.state || {}),
      users: { ...(data.state?.users || {}) },
      messages: { ...(data.state?.messages || {}) },
      qaRecords: { ...(data.state?.qaRecords || {}) },
    },
  };
}
