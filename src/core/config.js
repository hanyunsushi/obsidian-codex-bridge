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
  cloudflareBackup: {
    accountId: "",
    bucket: "obsidian-codex-bridge-backup",
    repoPath: "/Users/hinaw/obsidian-codex-bridge",
    keychainService: "obsidian-codex-bridge-cloudflare-r2",
    schedule: {
      enabled: false,
      hour: 3,
      minute: 0,
    },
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
  triage: {
    maxInboxFileBytes: 4 * 1024 * 1024,
    folderName: "00-inbox",
    filePrefix: "知识库琐碎信息收件箱",
    scopeFilePrefixes: {
      xinsha: "新沙营销琐碎信息收件箱",
    },
    defaultTag: "#未分类",
    defaultMaturity: "raw",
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
    triageRecords: {},
    userPermissions: {},
    historyPins: {},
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
    cloudflareBackup: {
      ...DEFAULT_SETTINGS.cloudflareBackup,
      ...(activeOverrides.cloudflareBackup || {}),
      schedule: {
        ...DEFAULT_SETTINGS.cloudflareBackup.schedule,
        ...(activeOverrides.cloudflareBackup?.schedule || {}),
      },
    },
    retrieval: { ...DEFAULT_SETTINGS.retrieval, ...(activeOverrides.retrieval || {}) },
    qa: { ...DEFAULT_SETTINGS.qa, ...(activeOverrides.qa || {}) },
    triage: {
      ...DEFAULT_SETTINGS.triage,
      ...(activeOverrides.triage || {}),
      scopeFilePrefixes: {
        ...DEFAULT_SETTINGS.triage.scopeFilePrefixes,
        ...(activeOverrides.triage?.scopeFilePrefixes || {}),
      },
    },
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
      triageRecords: { ...(data.state?.triageRecords || {}) },
      userPermissions: { ...(data.state?.userPermissions || {}) },
      historyPins: { ...(data.state?.historyPins || {}) },
    },
  };
}
