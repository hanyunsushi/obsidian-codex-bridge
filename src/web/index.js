export function indexHtml() {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Obsidian Codex Bridge</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <main class="app-shell">
    <aside class="sidebar" aria-label="Bridge navigation">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true">OC</div>
        <div>
          <p class="eyebrow">Obsidian Codex</p>
          <h1>Bridge</h1>
        </div>
      </div>

      <section class="auth-card" id="authCard">
        <div class="section-head">
          <span>用户</span>
          <button id="logout" class="link-button" type="button" hidden>退出</button>
        </div>
        <div id="userPanel" class="user-panel" hidden>
          <div class="avatar" id="avatar">U</div>
          <div>
            <strong id="userName">未登录</strong>
            <p id="userTrust">评分权重待建立</p>
          </div>
        </div>
        <form id="authForm" class="auth-form">
          <label for="loginName">用户名</label>
          <input id="loginName" autocomplete="username" placeholder="例如 hinaw">
          <label for="loginPassword">密码</label>
          <input id="loginPassword" type="password" autocomplete="current-password" placeholder="本地账号密码">
          <div class="auth-actions">
            <button id="login" type="submit">登录</button>
            <button id="register" class="ghost-button" type="button">注册</button>
          </div>
          <p class="microcopy" id="authHint">用于区分评分来源和计算用户置信度。</p>
        </form>
      </section>

      <section class="control-card">
        <div class="field">
          <label for="scope">知识范围</label>
          <select id="scope"></select>
        </div>
        <p class="scope-hint" id="scopeHint"></p>
      </section>

      <section class="control-card">
        <div class="field">
          <label for="token">API Token</label>
          <input id="token" placeholder="仅服务端设置后需要" autocomplete="off">
        </div>
        <button id="reload" class="ghost-button full" type="button">刷新配置</button>
      </section>
    </aside>

    <section class="chat-shell" aria-label="Knowledge chat">
      <header class="chat-top">
        <div>
          <p class="eyebrow">知识库问答</p>
          <h2>从 Obsidian 里找依据，再交给 Codex 理解</h2>
        </div>
        <div class="status" id="status">未连接</div>
      </header>

      <div id="messages" class="messages" aria-live="polite">
        <div class="empty-state">
          <span class="empty-kicker">本地桥接就绪</span>
          <h3>选择范围后直接提问。</h3>
          <p>回答会显示检索来源。高评分且复杂的问题会沉淀到对应知识库的 QA 文件。</p>
        </div>
      </div>

      <form id="askForm" class="composer">
        <textarea id="question" placeholder="输入问题。Shift+Enter 换行，Enter 发送。" rows="1"></textarea>
        <button id="send" type="submit" aria-label="发送">
          <span>发送</span>
        </button>
      </form>
    </section>
  </main>
  <script src="/app.js"></script>
</body>
</html>`;
}
