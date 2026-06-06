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
  <main class="shell">
    <section class="topbar">
      <div>
        <p class="eyebrow">Obsidian Codex Bridge</p>
        <h1>知识库问答</h1>
      </div>
      <div class="status" id="status">未连接</div>
    </section>

    <section class="workspace">
      <aside class="panel side">
        <label>用户</label>
        <input id="userId" value="hinaw" autocomplete="off">
        <label>范围</label>
        <select id="scope"></select>
        <label>API Token</label>
        <input id="token" placeholder="如已设置则填写" autocomplete="off">
        <button id="reload" type="button">刷新配置</button>
        <div class="hint" id="scopeHint"></div>
      </aside>

      <section class="panel chat">
        <div id="messages" class="messages"></div>
        <form id="askForm" class="composer">
          <textarea id="question" placeholder="输入问题。Shift+Enter 换行，Enter 发送。" rows="3"></textarea>
          <button id="send" type="submit">发送</button>
        </form>
      </section>
    </section>
  </main>
  <script src="/app.js"></script>
</body>
</html>`;
}
