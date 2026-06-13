export function indexHtml(assetVersion = "dev") {
  const version = encodeURIComponent(String(assetVersion || "dev"));
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="Obsidian Codex">
  <title>Obsidian Codex Bridge</title>
  <link rel="apple-touch-icon" href="/assets/bridge-logo.png">
  <link rel="icon" href="/assets/bridge-logo.png" type="image/png">
  <link rel="stylesheet" href="/styles.css?v=${version}">
</head>
<body>
  <div class="scrim" id="scrim" aria-hidden="true"></div>

  <div class="app-shell" id="appShell">
    <aside class="sidebar" id="sidebar" aria-label="侧边栏">
      <div class="sidebar-top">
        <button class="icon-btn mobile-only-close" id="closeDrawerBtn" aria-label="关闭侧边栏" type="button">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        </button>
        <div class="brand">
          <div class="brand-mark"><img class="brand-logo" src="/assets/bridge-logo.png" alt=""></div>
          <div class="brand-title">Obsidian Codex</div>
        </div>
        <button class="icon-btn collapse-btn" id="collapseBtn" aria-label="折叠侧边栏" title="折叠侧边栏" type="button">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        </button>
      </div>

      <div class="sidebar-main">
        <button class="new-chat" id="newChatBtn" title="新建问答" type="button">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
          <span class="new-chat-label">新建问答</span>
        </button>

        <div class="search-box">
          <span class="search-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m21 21-4.35-4.35M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </span>
          <input id="historySearch" type="search" placeholder="搜索历史问答">
        </div>

        <nav class="sidebar-nav" aria-label="主导航">
          <button class="nav-item active" data-view="chat" title="聊天" type="button">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 5.8A2.8 2.8 0 0 1 6.8 3h10.4A2.8 2.8 0 0 1 20 5.8v7.4a2.8 2.8 0 0 1-2.8 2.8H9l-5 4v-14Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>
            <span class="nav-text">聊天</span>
          </button>
          <button class="nav-item" data-view="triage" title="Knowledge Triage" type="button">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 4h14v4H5V4Zm0 7h14v9H5v-9Zm4-7v4m6-4v4m-6 10h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <span class="nav-text">Triage</span>
          </button>
          <button class="nav-item admin-only" data-view="system" title="系统设置" type="button" hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm7-3.5c0-.5-.05-.98-.15-1.44l2-1.55-2-3.46-2.37.95a7.5 7.5 0 0 0-2.48-1.43L13.65 2h-4l-.35 3.07A7.5 7.5 0 0 0 6.82 6.5l-2.37-.95-2 3.46 2 1.55A7.2 7.2 0 0 0 4.3 12c0 .5.05.98.15 1.44l-2 1.55 2 3.46 2.37-.95a7.5 7.5 0 0 0 2.48 1.43l.35 3.07h4l.35-3.07a7.5 7.5 0 0 0 2.48-1.43l2.37.95 2-3.46-2-1.55c.1-.46.15-.94.15-1.44Z" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <span class="nav-text">系统设置</span>
          </button>
        </nav>

        <div class="sidebar-section-title">历史问答</div>
        <div class="history" id="historyList">
          <div class="history-empty">暂无记录。登录后发送的问题会显示在这里。</div>
        </div>
      </div>

      <div class="sidebar-footer" id="sidebarFooter" data-account-entry>
        <button class="avatar avatar-btn account-avatar" id="accountBtn" aria-label="账号菜单" title="账号菜单" type="button">你</button>
        <div class="user-meta">
          <strong><span id="userName">未登录</span></strong>
          <span><span id="userTrust">使用 Creeperxco 账号</span></span>
        </div>
        <span class="account-chev" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="m9 18 6-6-6-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span>
      </div>
    </aside>

    <main class="workspace">
      <header class="topbar">
        <button class="icon-btn mobile-menu-btn" id="openDrawerBtn" aria-label="打开侧边栏" type="button">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        </button>
        <div class="top-title" id="topTitle">Obsidian Codex Bridge</div>
      </header>

      <div class="workspace-body">
        <section class="chat-area is-empty" id="chatView">
          <div class="messages" id="messages">
            <div class="thread" id="thread">
              <div class="empty-state" id="emptyState">
                <div class="welcome">
                  <div class="welcome-mark"><img class="welcome-logo" src="/assets/bridge-logo.png" alt=""></div>
                  <h1>今天查询哪个知识库？</h1>
                  <p>选择范围后提问。Bridge 会检索当前 Obsidian 片段，调用 codex-ai-agent 回答，并列出依据文件。</p>
                  <div class="prompt-grid">
                    <button class="prompt-card" data-prompt="请概括当前知识范围里最重要的制度要点，并列出依据文件。" type="button">
                      <strong>概括知识库要点</strong>
                      <span>从选定范围检索并总结关键信息。</span>
                    </button>
                    <button class="prompt-card" data-prompt="请根据知识库回答这个问题，并在最后列出依据文件。" type="button">
                      <strong>带依据问答</strong>
                      <span>要求回答末尾显示实际使用来源。</span>
                    </button>
                    <button class="prompt-card" data-prompt="请检查知识库中是否有相关内容，不足请说明缺口。" type="button">
                      <strong>核查资料缺口</strong>
                      <span>找不到依据时直接说明需要补充什么。</span>
                    </button>
                    <button class="prompt-card" data-prompt="请把这个复杂问题拆成判断步骤、风险点和处理建议。" type="button">
                      <strong>拆解复杂问题</strong>
                      <span>适合整理成可复用的处理口径。</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="composer-wrap">
            <form class="composer" id="composerForm">
              <textarea id="promptInput" rows="1" placeholder="请先登录 Creeperxco 账号"></textarea>
              <div class="composer-bar">
                <div class="composer-left">
                  <button class="scope-popup-btn" id="scopePopupBtn" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="scopePopup" title="知识库范围">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H10l2 2h5.5A2.5 2.5 0 0 1 20 9.5v8A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5v-10Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>
                    <span id="scopePopupLabel">知识范围</span>
                  </button>
                  <button class="chat-mode-btn" id="chatModeBtn" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="modePopup" title="聊天模式">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 7h14M7 12h10M10 17h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
                    <span id="chatModeLabel">常规</span>
                  </button>
                </div>
                <div class="composer-right">
                  <button class="send-btn" type="submit" id="sendBtn" aria-label="发送" disabled>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                  </button>
                </div>
              </div>
            </form>
            <div class="scope-popup" id="scopePopup" role="dialog" aria-label="选择知识库范围" hidden>
              <div class="scope-popup-head">
                <strong>知识库范围</strong>
                <span id="scopePopupHint">选择后用于后续提问。</span>
              </div>
              <div class="scope-popup-list" id="scopePopupList"></div>
            </div>
            <div class="mode-popup" id="modePopup" role="dialog" aria-label="选择聊天模式" hidden>
              <div class="scope-popup-head">
                <strong>聊天模式</strong>
                <span id="modePopupHint">只可在新对话发送前切换。</span>
              </div>
              <div class="mode-popup-list" id="modePopupList">
                <button class="mode-option active" data-mode-option="chat" type="button">
                  <span><strong>常规</strong><small>问答、评分、QA 写入按钮</small></span>
                </button>
                <button class="mode-option" data-mode-option="triage" type="button">
                  <span><strong>Creepee</strong><small>Knowledge Triage 分诊</small></span>
                </button>
              </div>
            </div>
            <div class="composer-note" id="composerNote">请先登录 Creeperxco 账号。</div>
          </div>
        </section>

        <section class="route-panel" id="scopePanel" hidden aria-label="知识范围页面">
          <div class="route-inner">
            <div class="route-hero">
              <button class="route-back" data-view="system" id="scopeBackBtn" type="button">返回系统设置</button>
              <span class="route-kicker">Scope</span>
              <h1>知识范围</h1>
              <p id="scopeHint">加载当前 Obsidian 范围。</p>
            </div>
            <div class="route-grid">
              <section class="route-card">
                <h2>当前范围</h2>
                <div class="bridge-field">
                  <label for="scope">范围</label>
                  <select id="scope"></select>
                  <div class="bridge-field-note" id="scopeChangeNotice">切换后会用于后续提问。</div>
                </div>
                <div class="bridge-field">
                  <label for="token">API Token</label>
                  <input id="token" placeholder="仅服务端设置后需要" autocomplete="off">
                </div>
                <button class="bridge-full-btn secondary" id="reload" type="button">刷新配置</button>
              </section>
              <section class="route-card">
                <h2>运行状态</h2>
                <div class="status-grid">
                  <span>服务</span><b id="serviceStatus">连接中</b>
                  <span>用户</span><b id="statusUser">未登录</b>
                  <span>QA</span><b id="qaCount">0 条</b>
                </div>
              </section>
            </div>
          </div>
        </section>

        <section class="route-panel" id="qaPanel" hidden aria-label="QA 沉淀页面">
          <div class="route-inner">
            <div class="route-hero">
              <button class="route-back" data-view="system" id="qaBackBtn" type="button">返回系统设置</button>
              <span class="route-kicker">QA Memory</span>
              <h1>QA 沉淀</h1>
              <p>QA 确认后会作为 Knowledge Triage 来源进入当前范围的确认队列；系统会先做重复和冲突预检，管理员确认后写入 inbox，后续晋升沿用 KT 流程。</p>
            </div>
            <section class="route-card">
              <div class="qa-summary">
                <span>已沉淀</span>
                <strong id="qaPanelCount">0 条</strong>
              </div>
              <div class="qa-list" id="qaList">
                <div class="qa-empty">暂无 QA 记录。</div>
              </div>
            </section>
          </div>
        </section>

        <section class="route-panel" id="systemPanel" hidden aria-label="系统设置页面">
          <div class="route-inner">
            <div class="route-hero">
              <span class="route-kicker">System</span>
              <h1>系统设置</h1>
              <p>这里集中管理 QA 沉淀、账号权限和 Cloudflare R2 灾备；普通用户只看到自己可用的入口。</p>
            </div>
            <div class="settings-grid">
              <button class="settings-link" data-view="scope" title="知识范围" type="button">
                <span class="settings-link-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H10l2 2h5.5A2.5 2.5 0 0 1 20 9.5v8A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5v-10Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>
                </span>
                <strong>知识范围</strong>
                <span>选择后续问答使用的 Obsidian 知识库范围，并刷新运行状态。</span>
              </button>
              <button class="settings-link" data-view="qa" title="QA 沉淀" type="button">
                <span class="settings-link-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 3h8l4 4v14H4V3h4Zm8 0v5h5M8 13h8M8 17h5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </span>
                <strong>QA 沉淀</strong>
                <span>查看由聊天触发的 QA 来源记录；确认后进入 KT 预检、管理员确认和 inbox 流程。</span>
              </button>
              <button class="settings-link admin-only" data-view="accounts" title="账号管理" type="button" hidden>
                <span class="settings-link-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M16 20v-1.5A3.5 3.5 0 0 0 12.5 15h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm10 8v-1.2a2.8 2.8 0 0 0-2.8-2.8H16M15.5 3.3a3.5 3.5 0 0 1 0 6.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </span>
                <strong>账号管理</strong>
                <span>管理员为 Sub2 用户分配可访问的知识范围，并由后端强制校验。</span>
              </button>
              <button class="settings-link admin-only" data-view="backup" title="灾备" type="button" hidden>
                <span class="settings-link-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 5 6v5c0 4.5 2.8 8 7 10 4.2-2 7-5.5 7-10V6l-7-3Zm-3 9 2 2 4-5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </span>
                <strong>灾备</strong>
                <span>配置 R2、执行 dry-run 或正式上传，并安装每日自动备份任务。</span>
              </button>
            </div>
          </div>
        </section>

        <section class="route-panel" id="triagePanel" hidden aria-label="Knowledge Triage 页面">
          <div class="route-inner">
            <div class="route-hero">
              <span class="route-kicker">Knowledge Triage</span>
              <h1>Knowledge Triage</h1>
              <p>独立分诊会话会加载 knowledge-triage skill，并把写入建议交给 Bridge 按权限处理。</p>
            </div>
            <div class="route-grid triage-grid">
              <section class="route-card">
                <div class="accounts-toolbar">
                  <div>
                    <h2>确认队列</h2>
                    <p>管理员确认后写入 inbox；正式文档晋升也在这里确认。</p>
                  </div>
                  <button class="bridge-full-btn secondary compact-action" id="triageReloadBtn" type="button">刷新确认队列</button>
                </div>
                <div class="triage-filters">
                  <select id="triageStatusFilter" aria-label="筛选 Triage 状态">
                    <option value="active">处理中</option>
                    <option value="all">全部</option>
                    <option value="pending_write">待确认写入</option>
                    <option value="written">已写入</option>
                    <option value="pending_promotion">待确认晋升</option>
                    <option value="promoted">已晋升</option>
                    <option value="rejected">已驳回</option>
                    <option value="withdrawn">已撤回</option>
                    <option value="deleted">已删除</option>
                  </select>
                  <input id="triageSearch" type="search" placeholder="搜索内容、标签、来源">
                </div>
                <div class="triage-list" id="triageList">
                  <div class="qa-empty">暂无 triage 记录。</div>
                </div>
              </section>
            </div>
          </div>
        </section>

        <section class="route-panel" id="accountsPanel" hidden aria-label="账号管理页面">
          <div class="route-inner">
            <div class="route-hero">
              <button class="route-back" data-view="system" id="accountsBackBtn" type="button">返回系统设置</button>
              <span class="route-kicker">Admin</span>
              <h1>账号管理</h1>
              <p>Sub2 管理员可为普通用户指定允许访问的知识范围；管理员账号默认拥有全部范围。</p>
            </div>
            <section class="route-card">
              <div class="accounts-toolbar">
                <div>
                  <h2>用户权限</h2>
                  <p>只影响 Bridge 的检索和 QA 写回范围，不修改 Sub2 账号本身。</p>
                </div>
                <button class="bridge-full-btn secondary compact-action" id="accountsReloadBtn" type="button">刷新用户</button>
              </div>
              <div class="accounts-list" id="accountsList">
                <div class="qa-empty">管理员登录后可查看用户。</div>
              </div>
            </section>
          </div>
        </section>

        <section class="route-panel" id="backupPanel" hidden aria-label="灾备页面">
          <div class="route-inner">
            <div class="route-hero">
              <button class="route-back" data-view="system" id="backupBackBtn" type="button">返回系统设置</button>
              <span class="route-kicker">Cloudflare R2</span>
              <h1>灾备</h1>
              <p>Sub2 管理员可在后端保存 Cloudflare R2 配置并手动执行 Bridge 运行快照备份。</p>
            </div>
            <div class="route-grid backup-grid">
              <section class="route-card">
                <h2>R2 配置</h2>
                <form id="backupForm" class="backup-form">
                  <div class="bridge-field">
                    <label for="backupAccountId">Cloudflare Account ID</label>
                    <input id="backupAccountId" autocomplete="off" placeholder="账户 ID">
                  </div>
                  <div class="bridge-field">
                    <label for="backupBucket">R2 Bucket</label>
                    <input id="backupBucket" autocomplete="off" placeholder="obsidian-codex-bridge-backup">
                  </div>
                  <div class="bridge-field">
                    <label for="backupApiToken">API Token</label>
                    <input id="backupApiToken" type="password" autocomplete="off" placeholder="留空则不修改 Keychain 中的 Token">
                  </div>
                  <label class="backup-clear-token">
                    <input id="backupClearToken" type="checkbox">
                    <span>清除已保存 Token</span>
                  </label>
                  <div class="bridge-field">
                    <label for="backupRepoPath">项目仓库路径</label>
                    <input id="backupRepoPath" autocomplete="off" placeholder="/Users/hinaw/obsidian-codex-bridge">
                  </div>
                  <div class="bridge-field">
                    <label for="backupScheduleTime">每日自动上传</label>
                    <div class="backup-schedule-row">
                      <label class="backup-schedule-toggle">
                        <input id="backupScheduleEnabled" type="checkbox">
                        <span class="switch-ui" aria-hidden="true"></span>
                        <span>开启</span>
                      </label>
                      <input id="backupScheduleTime" type="time" value="03:00">
                    </div>
                    <div class="backup-status" id="backupScheduleInfo">未安装每日任务。</div>
                  </div>
                  <button class="bridge-full-btn" id="backupSaveBtn" type="submit">保存灾备配置</button>
                  <div class="backup-status" id="backupStatus">管理员登录后加载配置。</div>
                </form>
              </section>
              <section class="route-card">
                <div class="accounts-toolbar">
                  <div>
                    <h2>执行备份</h2>
                    <p>先 dry-run 检查清单；确认无误后再上传到 R2。</p>
                  </div>
                </div>
                <div class="backup-actions">
                  <button class="bridge-full-btn secondary" id="backupDryRunBtn" type="button">Dry-run 检查</button>
                  <button class="bridge-full-btn" id="backupRunBtn" type="button">立即备份到 R2</button>
                  <button class="bridge-full-btn secondary backup-wide-action" id="backupInstallScheduleBtn" type="button">安装/更新每日自动上传</button>
                </div>
                <pre class="backup-result" id="backupResult">等待执行。</pre>
              </section>
            </div>
          </div>
        </section>
      </div>
    </main>
  </div>

  <div class="toast-region" id="toastRegion" aria-live="polite" aria-atomic="true"></div>

  <div class="account-menu" id="accountMenu">
    <div class="account-head">
      <div class="avatar account-avatar" id="accountAvatar">你</div>
      <div>
        <strong id="accountName">未登录</strong>
        <span id="accountTrust">使用 Creeperxco 账号</span>
      </div>
    </div>
    <form class="bridge-menu-section" id="authForm">
      <div class="auth-title" id="authTitle">Creeperxco 登录</div>
      <div class="bridge-field">
        <label for="loginEmail">邮箱</label>
        <input id="loginEmail" type="email" autocomplete="username" placeholder="name@example.com">
      </div>
      <div class="bridge-field">
        <label for="loginPassword">密码</label>
        <input id="loginPassword" type="password" autocomplete="current-password" placeholder="Creeperxco 账号密码">
      </div>
      <div class="bridge-field verify-field" id="registerPanel" hidden>
        <label for="verifyCode">注册验证码</label>
        <div class="inline-field">
          <input id="verifyCode" inputmode="numeric" autocomplete="one-time-code" placeholder="邮箱验证码">
          <button id="sendVerifyCode" class="secondary inline-action" type="button">发送</button>
        </div>
      </div>
      <div class="bridge-field" id="totpPanel" hidden>
        <label for="totpCode">二步验证码</label>
        <div class="inline-field">
          <input id="totpCode" inputmode="numeric" autocomplete="one-time-code" placeholder="6 位动态码">
          <button id="complete2FA" class="secondary inline-action" type="button">验证</button>
        </div>
      </div>
      <div class="bridge-auth-actions">
        <button id="login" type="submit">登录</button>
      </div>
      <div class="auth-switch-row">
        <button id="showRegister" class="bridge-link-btn compact" type="button">创建账号</button>
        <button id="showLogin" class="bridge-link-btn compact" type="button" hidden>返回登录</button>
      </div>
      <button id="openSub2Register" class="bridge-link-btn" type="button">打开 Creeperxco 注册页</button>
      <p class="bridge-hint" id="authHint">身份来自 Sub2；桥接端只保存会话、评分可信度和 QA 沉淀记录。</p>
    </form>
    <div class="bridge-menu-section" id="sessionPanel" hidden>
      <button class="bridge-full-btn secondary" id="logout" type="button">退出登录</button>
    </div>
  </div>

  <script src="/app.js?v=${version}"></script>
</body>
</html>`;
}
