export function stylesCss() {
  return `
    @font-face {
      font-family: "Anthropic Sans";
      src: url("/assets/fonts/69971a00a3295036497e1a28_AnthropicSans-Roman-Web.woff2") format("woff2");
      font-style: normal;
      font-weight: 400 500;
      font-display: swap;
    }

    @font-face {
      font-family: "Anthropic Sans";
      src: url("/assets/fonts/69971a016067bf14b9b8f48d_AnthropicSans-Italic-Web.woff2") format("woff2");
      font-style: italic;
      font-weight: 400 500;
      font-display: swap;
    }

    @font-face {
      font-family: "Anthropic Serif";
      src: url("/assets/fonts/69971a1551eb6cda0d656e8a_AnthropicSerif-Roman-Web.woff2") format("woff2");
      font-style: normal;
      font-weight: 400 500;
      font-display: swap;
    }

    @font-face {
      font-family: "Anthropic Serif";
      src: url("/assets/fonts/69971a15a9fb8c1107a3570e_AnthropicSerif-Italic-Web.woff2") format("woff2");
      font-style: italic;
      font-weight: 400 500;
      font-display: swap;
    }

    @font-face {
      font-family: "Anthropic Mono";
      src: url("/assets/fonts/69971a2e55d24d61bc045b1a_AnthropicMono-Roman-Web.woff2") format("woff2");
      font-style: normal;
      font-weight: 400;
      font-display: swap;
    }

    @font-face {
      font-family: "Anthropic Mono";
      src: url("/assets/fonts/69971a2eb93743112c30fe9c_AnthropicMono-Italic-Web.woff2") format("woff2");
      font-style: italic;
      font-weight: 400;
      font-display: swap;
    }

    :root {
      --bg: #faf9f5;
      --surface: #f0eee6;
      --white: #ffffff;
      --fg: #141413;
      --dark: #3d3d3a;
      --text: #3d3d3a;
      --muted: #5e5d59;
      --faint: #87867f;
      --sand: #e8e6dc;
      --line: #f0eee6;
      --ring-color: #d1cfc5;
      --accent: #d97757;
      --accent-2: #c6613f;
      --red: #bf4d43;
      --parchment: #faf9f5;
      --ivory: #faf9f5;
      --sand-2: #f0eee6;
      --near-black: #141413;
      --charcoal: #3d3d3a;
      --olive: #5e5d59;
      --stone: #87867f;
      --silver: #b0aea5;
      --terracotta: #d97757;
      --crimson: #bf4d43;
      --focus: #2c84db;
      --green: #6ea100;
      --success-soft: #f1f8e8;
      --success-border: #c9dfaa;
      --info-soft: #eef5fb;
      --info-border: #c7dcef;
      --warning-soft: #fff9ef;
      --warning-border: #ffedcc;
      --error-soft: #fff1f0;
      --error-border: #ebcece;
      --border: #f0eee6;
      --border-soft: #f0eee6;
      --ring: #d1cfc5;
      --border-subtle: rgba(20,19,19,.08);
      --border-hover: rgba(20,19,19,.16);
      --shadow-soft: rgba(20,20,19,.045) 0 10px 32px;
      --shadow-menu: rgba(0,0,0,.05) 0 4px 24px;
      --font-serif: "Anthropic Serif", Georgia, "Times New Roman", "Songti SC", "Noto Serif CJK SC", "Source Han Serif SC", SimSun, serif;
      --font-sans: "Anthropic Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Noto Sans CJK SC", "Source Han Sans SC", "Microsoft YaHei", system-ui, sans-serif;
      --font-mono: "Anthropic Mono", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      --radius-sm: 8px;
      --radius-md: 12px;
      --radius-lg: 18px;
      --radius-xl: 28px;
      --sidebar-w: 292px;
      --composer-max: 840px;
    }

    ::selection {
      background: color-mix(in srgb, var(--accent) 50%, transparent);
      color: var(--fg);
    }

    * {
      box-sizing: border-box;
    }

    html,
    body {
      width: 100%;
      height: 100%;
      margin: 0;
      background: var(--bg);
      color: var(--fg);
      font-family: var(--font-sans);
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
      overflow: hidden;
    }

    button,
    input,
    textarea,
    select {
      font: inherit;
    }

    button {
      border: 0;
      cursor: pointer;
    }

    .new-chat,
    .tool-btn,
    .rating-row button,
    .qa-confirm-actions button,
    .kt-draft-choice-actions button,
    .kt-feedback-form button,
    .inline-action,
    .bridge-auth-actions button,
    .bridge-full-btn,
    .route-back,
    .bridge-link-btn {
      --button-bg: var(--near-black);
      --button-fg: var(--ivory);
      --button-border: var(--near-black);
      --button-bg-hover: var(--button-bg);
      --button-fg-hover: var(--button-fg);
      --button-border-hover: var(--button-border);
      --button-spacer: 0rem;
      --button-spacer-hover: 1px;
      --button-border-width: 1px;
      --button-border-width-hover: 2px;
      --button-radius: 8px;
      --button-padding: 8px 16px;
      border-radius: var(--button-radius);
      background: var(--button-bg);
      color: var(--button-fg);
      padding: var(--button-padding);
      box-shadow: 0 0 0 var(--button-spacer) var(--button-bg), 0 0 0 var(--button-border-width) var(--button-border);
      transition: color .1s ease-in-out, background-color .2s ease-in-out, box-shadow .2s ease-in-out, opacity .2s ease-in-out, transform .12s ease;
    }

    .new-chat,
    .bridge-auth-actions button:not(.secondary),
    .bridge-full-btn:not(.secondary),
    .bridge-full-btn.save-permissions,
    .qa-confirm-yes,
    .kt-record-optimized,
    .kt-feedback-submit {
      --button-bg: var(--near-black);
      --button-fg: var(--ivory);
      --button-border: var(--muted);
      --button-bg-hover: var(--dark);
      --button-border-hover: var(--muted);
    }

    .inline-action,
    .bridge-auth-actions .secondary,
    .bridge-full-btn.secondary,
    .qa-confirm-no,
    .kt-record-original,
    .kt-feedback-toggle,
    .kt-feedback-cancel,
    .route-back {
      --button-bg: transparent;
      --button-fg: var(--near-black);
      --button-border: var(--near-black);
      --button-bg-hover: var(--near-black);
      --button-fg-hover: var(--ivory);
      --button-border-hover: var(--near-black);
      --button-spacer-hover: 0;
      --button-border-width-hover: 1px;
    }

    .tool-btn,
    .rating-row button,
    .bridge-link-btn {
      --button-bg: var(--ivory);
      --button-fg: var(--muted);
      --button-border: var(--border-soft);
      --button-bg-hover: var(--ivory);
      --button-fg-hover: var(--near-black);
      --button-border-hover: var(--border-soft);
      --button-padding: 0;
    }

    .new-chat:hover,
    .tool-btn:hover,
    .tool-btn:focus-visible,
    .rating-row button:hover,
    .rating-row button:focus-visible,
    .qa-confirm-actions button:hover,
    .qa-confirm-actions button:focus-visible,
    .kt-draft-choice-actions button:hover,
    .kt-draft-choice-actions button:focus-visible,
    .kt-feedback-form button:hover,
    .kt-feedback-form button:focus-visible,
    .inline-action:hover,
    .inline-action:focus-visible,
    .bridge-auth-actions button:hover,
    .bridge-auth-actions button:focus-visible,
    .bridge-full-btn:hover,
    .bridge-full-btn:focus-visible,
    .route-back:hover,
    .route-back:focus-visible,
    .bridge-link-btn:hover,
    .bridge-link-btn:focus-visible {
      background: var(--button-bg-hover);
      color: var(--button-fg-hover);
      box-shadow: 0 0 0 var(--button-spacer-hover) var(--button-bg), 0 0 0 var(--button-border-width-hover) var(--button-border-hover);
      text-decoration: none;
    }

    [hidden] {
      display: none !important;
    }

    button:focus-visible,
    input:focus-visible,
    textarea:focus-visible,
    select:focus-visible {
      outline: 2px solid var(--focus);
      outline-offset: 3px;
    }

    .app-shell {
      height: 100dvh;
      display: grid;
      grid-template-columns: var(--sidebar-w) minmax(0, 1fr);
      background: var(--bg);
      transition: grid-template-columns .26s ease;
    }

    .app-shell.sidebar-collapsed {
      grid-template-columns: 72px minmax(0, 1fr);
    }

    .sidebar {
      min-width: 0;
      border-right: 0;
      background: var(--surface);
      backdrop-filter: none;
      box-shadow: none;
      display: flex;
      flex-direction: column;
      position: relative;
      z-index: 30;
      overflow: hidden;
    }

    .sidebar-top {
      height: 64px;
      display: grid;
      grid-template-columns: minmax(0, 1fr) 42px;
      align-items: center;
      gap: 8px;
      padding: 10px 12px;
      border-bottom: 1px solid rgba(232,230,220,.78);
      flex: 0 0 auto;
    }

    .icon-btn {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      background: transparent;
      color: var(--charcoal);
      display: inline-grid;
      place-items: center;
      transition: background .16s ease, color .16s ease, box-shadow .16s ease, transform .12s ease;
    }

    .icon-btn:hover {
      background: var(--sand-2);
      color: var(--near-black);
      box-shadow: inset 0 0 0 1px var(--border-subtle);
    }

    .icon-btn:active,
    .new-chat:active,
    .send-btn:active {
      transform: scale(.98);
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .brand-mark,
    .welcome-mark,
    .avatar,
    .message-avatar {
      font-family: var(--font-serif);
    }

    .brand-mark {
      width: 31px;
      height: 31px;
      border-radius: 10px;
      background: transparent;
      color: var(--ivory);
      display: grid;
      place-items: center;
      box-shadow: none;
      padding: 0;
      flex: 0 0 auto;
      overflow: hidden;
    }

    .brand-logo,
    .welcome-logo,
    .message-logo {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .brand-title {
      font-family: var(--font-serif);
      font-size: 20px;
      line-height: 1;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .sidebar-main {
      flex: 1;
      min-height: 0;
      overflow: auto;
      padding: 12px;
      scrollbar-width: thin;
      scrollbar-color: #d7d4ca transparent;
    }

    .new-chat {
      width: 100%;
      min-height: 40px;
      --button-radius: 8px;
      --button-padding: 0 12px;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .new-chat:hover {
      background: var(--dark);
    }

    .search-box {
      margin-top: 12px;
      position: relative;
    }

    .search-box input {
      width: 100%;
      height: 40px;
      border-radius: 12px;
      border: 1px solid var(--ring-color);
      background: rgba(250,249,245,.78);
      color: var(--near-black);
      padding: 0 12px 0 38px;
      outline: none;
      transition: border .16s ease, box-shadow .16s ease, background .16s ease;
    }

    .search-box input:focus {
      border-color: var(--focus);
      box-shadow: 0 0 0 3px rgba(44,132,219,.16);
      background: var(--white);
    }

    .search-icon {
      position: absolute;
      left: 13px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--stone);
    }

    .sidebar-nav {
      margin: 16px 0 14px;
      display: grid;
      gap: 4px;
    }

    .nav-item {
      min-height: 40px;
      width: 100%;
      border-radius: 12px;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0 11px;
      background: transparent;
      color: var(--olive);
      text-align: left;
      transition: background .16s ease, color .16s ease;
    }

    .nav-item:hover {
      background: var(--sand);
      color: var(--near-black);
    }

    .nav-item.active {
      background: var(--sand);
      color: var(--near-black);
      box-shadow: inset 0 0 0 1px var(--border-subtle);
    }

    .sidebar-section-title {
      margin: 16px 4px 8px;
      color: var(--stone);
      font-size: 12px;
      font-weight: 650;
    }

    .history {
      display: grid;
      gap: 4px;
    }

    .history-row {
      width: 100%;
      min-height: 44px;
      border-radius: 12px;
      background: transparent;
      color: var(--charcoal);
      display: grid;
      grid-template-columns: 28px minmax(0, 1fr) auto;
      gap: 6px;
      align-items: center;
      padding: 3px 4px;
    }

    .history-row:hover {
      background: var(--sand);
    }

    .history-row.is-local-draft {
      background: var(--warning-soft);
      box-shadow: inset 0 0 0 1px var(--warning-border);
    }

    .history-pin {
      width: 28px;
      height: 28px;
      border-radius: 9px;
      background: transparent;
      color: var(--stone);
      display: inline-grid;
      place-items: center;
      font-size: 12px;
      line-height: 1;
      transition: background .16s ease, color .16s ease;
    }

    .history-pin:hover,
    .history-row.is-pinned .history-pin {
      background: var(--sand);
      color: var(--near-black);
    }

    .history-open {
      min-width: 0;
      min-height: 38px;
      background: transparent;
      color: inherit;
      padding: 5px 0;
      text-align: left;
      display: grid;
      gap: 3px;
    }

    .history-title {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 14px;
    }

    .history-meta {
      display: flex;
      gap: 8px;
      color: var(--stone);
      font-size: 11px;
    }

    .history-delete {
      min-width: 42px;
      height: 28px;
      border-radius: 9px;
      background: rgba(250,249,245,.72);
      color: var(--stone);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0 9px;
      font-size: 12px;
      font-weight: 600;
      line-height: 1;
      white-space: nowrap;
      box-shadow: inset 0 0 0 1px var(--border-subtle);
      opacity: 0;
      pointer-events: none;
      transform: translateX(3px);
      transition: background .16s ease, color .16s ease, transform .12s ease, box-shadow .16s ease, opacity .16s ease;
    }

    .history-row:hover .history-delete {
      opacity: 1;
      pointer-events: auto;
      transform: translateX(0);
    }

    .history-delete:hover {
      background: rgba(181,51,51,.14);
      color: var(--crimson);
      box-shadow: inset 0 0 0 1px rgba(181,51,51,.22);
    }

    .history-delete.is-confirming {
      background: rgba(181,51,51,.16);
      color: var(--crimson);
      box-shadow: inset 0 0 0 1px rgba(181,51,51,.2);
      opacity: 1;
      pointer-events: auto;
      transform: translateX(0);
    }

    .history-delete:active {
      transform: scale(.96);
    }

    .history-empty {
      color: var(--stone);
      font-size: 13px;
      line-height: 1.5;
      padding: 10px 4px;
    }

    .status-grid {
      margin-top: 10px;
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 8px 12px;
      font-size: 13px;
    }

    .status-grid span {
      color: var(--stone);
    }

    .status-grid b {
      color: var(--charcoal);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-weight: 650;
    }

    .sidebar-footer {
      min-height: 68px;
      display: grid;
      grid-template-columns: 38px minmax(0, 1fr) 38px;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-top: 1px solid var(--border-soft);
      flex: 0 0 auto;
      position: relative;
      cursor: pointer;
      transition: background .16s ease;
    }

    .sidebar-footer:hover {
      background: var(--sand);
    }

    .avatar {
      width: 38px;
      height: 38px;
      border-radius: 13px;
      background: var(--terracotta);
      color: var(--ivory);
      display: grid;
      place-items: center;
      font-size: 18px;
    }

    .account-avatar {
      background: var(--terracotta);
      color: var(--ivory);
      font-family: var(--font-sans);
      font-weight: 760;
      letter-spacing: 0;
    }

    .avatar-btn {
      border: 0;
      cursor: pointer;
      transition: transform .12s ease, box-shadow .16s ease;
    }

    .avatar-btn:hover {
      box-shadow: 0 0 0 1px var(--border-hover), rgba(20,20,19,.06) 0 8px 20px;
    }

    .account-chev {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      color: var(--stone);
      display: grid;
      place-items: center;
      transition: background .16s ease, color .16s ease;
    }

    .sidebar-footer:hover .account-chev {
      background: var(--sand);
      color: var(--near-black);
    }

    .user-meta {
      min-width: 0;
      display: grid;
      gap: 3px;
    }

    .user-meta strong,
    .user-meta span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .user-meta strong {
      font-size: 14px;
    }

    .user-meta span {
      color: var(--stone);
      font-size: 12px;
    }

    .workspace {
      min-width: 0;
      display: grid;
      grid-template-rows: 64px minmax(0, 1fr);
      overflow: hidden;
    }

    .workspace-body {
      min-height: 0;
      position: relative;
      overflow: hidden;
    }

    .topbar {
      height: 64px;
      border-bottom: 1px solid var(--border-soft);
      background: rgba(250,249,245,.88);
      backdrop-filter: blur(18px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 16px;
      position: relative;
      z-index: 20;
    }

    .mobile-menu-btn,
    .mobile-only-close {
      display: none;
    }

    .account-menu {
      position: fixed;
      width: 320px;
      border-radius: 18px;
      background: var(--surface);
      border: 1px solid var(--ring-color);
      box-shadow: var(--shadow-menu);
      display: none;
      overflow: hidden;
      z-index: 80;
    }

    .account-menu.open {
      display: block;
      animation: fadeUp .16s ease both;
    }

    .top-title {
      min-width: 0;
      text-align: center;
      color: var(--stone);
      font-size: 14px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: min(420px, 44vw);
    }

    .account-head {
      padding: 12px;
      display: flex;
      gap: 10px;
      align-items: center;
      border-bottom: 1px solid var(--border-soft);
      margin-bottom: 6px;
    }

    .account-head strong {
      display: block;
      font-size: 14px;
    }

    .account-head span {
      display: block;
      font-size: 12px;
      color: var(--stone);
      margin-top: 2px;
    }

    .chat-area {
      height: calc(100dvh - 64px);
      display: grid;
      grid-template-rows: minmax(0, 1fr) auto;
      position: relative;
      overflow: hidden;
    }

    .chat-area[hidden],
    .route-panel[hidden] {
      display: none;
    }

    .messages {
      min-height: 0;
      overflow: auto;
      padding: clamp(18px, 3vw, 42px) 20px 18px;
      scroll-behavior: smooth;
      scrollbar-width: thin;
      scrollbar-color: #d7d4ca transparent;
    }

    .chat-area.is-empty .messages {
      overflow-y: auto;
      padding-bottom: 8px;
    }

    .chat-area.is-empty .thread {
      height: 100%;
      padding-bottom: 0;
    }

    .thread {
      width: min(100%, 850px);
      margin: 0 auto;
      display: grid;
      gap: 26px;
      padding-bottom: 24px;
    }

    .empty-state {
      min-height: 100%;
      display: grid;
      place-items: center;
      padding: 14px 0 30px;
    }

    .welcome {
      width: min(100%, 820px);
      margin: 0 auto;
      text-align: center;
      animation: fadeUp .34s ease both;
    }

    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .welcome-mark {
      width: 54px;
      height: 54px;
      border-radius: 18px;
      background: transparent;
      color: var(--ivory);
      display: grid;
      place-items: center;
      margin: 0 auto 18px;
      box-shadow: none;
      padding: 0;
      overflow: hidden;
    }

    .welcome h1 {
      margin: 0;
      font-family: var(--font-serif);
      font-weight: 500;
      font-size: clamp(32px, 4.6vw, 52px);
      line-height: 1.12;
      text-wrap: balance;
    }

    .welcome p {
      margin: 14px auto 0;
      max-width: 640px;
      color: var(--olive);
      font-size: clamp(15px, 1.8vw, 18px);
      line-height: 1.6;
      text-wrap: pretty;
    }

    .prompt-grid {
      margin-top: 28px;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
      text-align: left;
    }

    .prompt-card {
      min-height: 100px;
      border-radius: 16px;
      background: var(--ivory);
      border: 1px solid var(--border-subtle);
      padding: 16px;
      box-shadow: 0 4px 24px rgba(0,0,0,.05);
      color: var(--near-black);
      transition: background-color 350ms ease, border-color .25s ease, box-shadow .25s ease, color .2s ease;
    }

    .prompt-grid:has(.prompt-card:hover, .prompt-card:focus-visible) .prompt-card:not(:hover):not(:focus-visible) {
      background: var(--sand);
    }

    .prompt-card:hover,
    .prompt-card:focus-visible {
      border-color: var(--border-hover);
      box-shadow: 0 8px 28px rgba(0,0,0,.08);
    }

    .prompt-card strong {
      display: block;
      font-family: var(--font-serif);
      font-weight: 500;
      font-size: 18px;
      margin-bottom: 7px;
    }

    .prompt-card span {
      color: var(--olive);
      line-height: 1.45;
      font-size: 14px;
    }

    .message {
      display: grid;
      grid-template-columns: 38px minmax(0, 1fr);
      gap: 13px;
      align-items: start;
      animation: fadeUp .22s ease both;
    }

    .message.user {
      grid-template-columns: minmax(0, 1fr) 38px;
    }

    .message.user .message-avatar {
      grid-column: 2;
      background: var(--terracotta);
      color: var(--ivory);
      font-family: var(--font-sans);
      font-weight: 760;
      letter-spacing: 0;
    }

    .message.user .message-body {
      grid-column: 1;
      justify-self: end;
      max-width: min(680px, 92%);
    }

    .message-avatar {
      width: 38px;
      height: 38px;
      border-radius: 13px;
      background: transparent;
      color: var(--ivory);
      display: grid;
      place-items: center;
      font-size: 20px;
      font-weight: 500;
      box-shadow: none;
      padding: 0;
      overflow: hidden;
    }

    .message-body {
      min-width: 0;
      max-width: 100%;
    }

    .message.assistant .message-body {
      justify-self: stretch;
      width: 100%;
    }

    .bubble {
      border-radius: 18px;
      padding: 16px 18px;
      background: var(--surface);
      border: 1px solid var(--border-subtle);
      box-shadow: none;
    }

    .message.user .bubble {
      background: var(--sand);
      border-color: var(--border-subtle);
      color: var(--near-black);
      border-bottom-right-radius: 7px;
    }

    .message.assistant .bubble {
      border-bottom-left-radius: 7px;
    }

    .bridge-text {
      color: var(--text);
      line-height: 1.68;
      font-size: 15.8px;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }

    .thought-meta {
      margin-bottom: 8px;
      color: var(--stone);
      font-size: 12px;
      line-height: 1.25;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }

    .sources-box {
      margin-top: 12px;
      border-top: 1px solid var(--border-soft);
      padding-top: 10px;
      color: var(--olive);
      font-size: 13px;
      line-height: 1.5;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }

    .message-tools {
      display: flex;
      align-items: center;
      gap: 4px;
      margin-top: 8px;
      color: var(--stone);
    }

    .message.user .message-tools {
      justify-content: flex-end;
    }

    .message.assistant .message-tools,
    .message.error .message-tools {
      justify-content: flex-start;
    }

    .tool-btn {
      width: 30px;
      height: 30px;
      min-width: 30px;
      --button-radius: 8px;
      display: inline-grid;
      place-items: center;
      font-size: 12px;
    }

    .tool-btn svg {
      width: 15px;
      height: 15px;
      display: block;
    }

    .tool-btn.is-copied,
    .message-edit-btn:hover {
      --button-fg: var(--near-black);
      --button-fg-hover: var(--near-black);
      color: var(--near-black);
    }

    .message-edit-btn,
    .rating-toggle-btn,
    .qa-toggle-btn {
      color: var(--muted);
    }

    .typing {
      display: inline-flex;
      gap: 4px;
      align-items: center;
      height: 20px;
    }

    .thinking-line {
      min-height: 26px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--accent);
      max-width: 100%;
    }

    .thinking-object-slot {
      width: 26px;
      height: 26px;
      display: inline-grid;
      place-items: center;
      flex: 0 0 auto;
      margin: -2px 0 -2px -1px;
      overflow: hidden;
    }

    .ccd-thinking-object {
      width: 24px;
      height: 24px;
      display: block;
      position: relative;
      overflow: hidden;
      pointer-events: none;
      user-select: none;
      color: var(--accent-2);
      mix-blend-mode: multiply;
      line-height: 0;
    }

    .ccd-logo-thinking-object {
      aspect-ratio: 1;
    }

    .ccd-thinking-frames {
      width: 100%;
      height: auto;
      animation: ccd-logo-thinking var(--ccd-thinking-duration, 810ms) steps(var(--ccd-thinking-frames), jump-none) infinite;
      transform: translateY(0);
      will-change: transform;
    }

    .ccd-thinking-frames svg {
      width: 100%;
      height: auto;
      display: block;
      fill: currentColor;
    }

    @keyframes ccd-logo-thinking {
      to {
        transform: translateY(var(--ccd-thinking-end, -88.888889%));
      }
    }

    .thinking-word {
      color: var(--accent);
      font-size: 13px;
      line-height: 1.2;
      font-weight: 650;
      overflow-wrap: anywhere;
    }

    .kt-thinking-steps {
      margin: 10px 0 0 34px;
      padding: 8px 0 0 14px;
      border-left: 1px solid rgba(201,100,66,.34);
      color: var(--muted);
      font-size: 12px;
      line-height: 1.55;
    }

    .kt-thinking-title {
      margin-bottom: 6px;
      color: var(--accent);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0;
    }

    .kt-thinking-steps ol {
      margin: 0;
      padding: 0 0 0 16px;
    }

    .kt-thinking-steps li {
      padding-left: 2px;
      margin: 0 0 2px;
    }

    .kt-thinking-steps li strong {
      display: block;
      color: var(--charcoal);
      font-size: 12px;
      font-weight: 730;
      line-height: 1.35;
    }

    .kt-thinking-steps li span {
      display: block;
      color: var(--muted);
      overflow-wrap: anywhere;
    }

    .typing i {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent);
      animation: typing 1.15s infinite ease-in-out;
    }

    .typing i:nth-child(2) { animation-delay: .12s; }
    .typing i:nth-child(3) { animation-delay: .24s; }

    @keyframes typing {
      0%, 80%, 100% { transform: translateY(0); opacity: .42; }
      40% { transform: translateY(-4px); opacity: 1; }
    }

    .rating-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      margin-top: 10px;
      color: var(--stone);
      font-size: 12px;
    }

    .rating-row[hidden],
    .qa-confirm[hidden] {
      display: none;
    }

    .rating-row button {
      width: 30px;
      height: 30px;
      --button-radius: 8px;
    }

    .rating-row button.preview,
    .rating-row button.active {
      --button-bg: var(--terracotta);
      --button-fg: var(--ivory);
      --button-border: var(--terracotta);
      --button-bg-hover: var(--terracotta);
      --button-fg-hover: var(--ivory);
      --button-border-hover: var(--terracotta);
    }

    .rating-row button:active {
      transform: scale(.96);
    }

    .rating-note {
      color: var(--green);
      margin-left: 4px;
    }

    .qa-confirm {
      margin-top: 12px;
      width: 100%;
      min-width: min(100%, 280px);
      max-width: 100%;
      border-radius: 15px;
      border: 1px solid var(--border-subtle);
      background: rgba(240,238,230,.62);
      padding: 12px;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
    }

    .qa-confirm > div {
      min-width: 0;
    }

    .qa-confirm strong,
    .qa-confirm span {
      display: block;
    }

    .qa-confirm strong {
      color: var(--near-black);
      font-size: 13px;
      line-height: 1.45;
    }

    .qa-confirm span {
      margin-top: 4px;
      color: var(--olive);
      font-size: 12px;
      line-height: 1.45;
    }

    .qa-confirm-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .qa-confirm-actions button {
      min-height: 32px;
      --button-radius: 8px;
      --button-padding: 0 11px;
      font-size: 12px;
      font-weight: 700;
      white-space: nowrap;
    }

    .qa-confirm-actions button:active {
      transform: scale(.97);
    }

    .qa-confirm.is-done {
      border-color: var(--success-border);
      background: var(--success-soft);
    }

    .kt-draft-panel {
      margin-top: 12px;
      width: 100%;
      border-radius: 15px;
      border: 1px solid var(--border-subtle);
      background: rgba(240,238,230,.62);
      padding: 12px;
      display: grid;
      gap: 12px;
    }

    .kt-draft-section strong,
    .kt-draft-versions strong {
      display: block;
      margin-bottom: 6px;
      color: var(--near-black);
      font-size: 12px;
      line-height: 1.35;
      font-weight: 760;
    }

    .kt-draft-process ul {
      margin: 0;
      padding: 0;
      list-style: none;
      display: grid;
      gap: 7px;
    }

    .kt-draft-process li {
      display: grid;
      grid-template-columns: 62px minmax(0, 1fr);
      gap: 8px;
      color: var(--muted);
      font-size: 12px;
      line-height: 1.45;
    }

    .kt-draft-process b {
      color: var(--accent);
      font-weight: 750;
    }

    .kt-draft-versions {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: 10px;
    }

    .kt-draft-versions p {
      margin: 0;
      min-height: 42px;
      border-radius: 10px;
      border: 1px solid var(--border-subtle);
      background: rgba(232,230,220,.36);
      padding: 9px 10px;
      color: var(--charcoal);
      font-size: 13px;
      line-height: 1.5;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }

    .kt-draft-choice-actions,
    .kt-feedback-form div {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }

    .kt-draft-choice-actions button,
    .kt-feedback-form button {
      min-height: 32px;
      --button-radius: 8px;
      --button-padding: 0 11px;
      font-size: 12px;
      font-weight: 750;
      white-space: nowrap;
    }

    .kt-feedback-form {
      display: grid;
      gap: 8px;
    }

    .kt-feedback-form[hidden] {
      display: none;
    }

    .kt-feedback-form textarea {
      width: 100%;
      min-width: 0;
      resize: vertical;
      border: 1px solid var(--ring-color);
      border-radius: 10px;
      background: var(--ivory);
      color: var(--near-black);
      padding: 9px 10px;
      font-size: 13px;
      line-height: 1.45;
    }

    .kt-draft-note {
      min-height: 18px;
      color: var(--green);
      font-size: 12px;
      line-height: 1.45;
    }

    .kt-draft-panel.is-done {
      border-color: var(--success-border);
      background: var(--success-soft);
    }

    .kt-write-success {
      display: grid;
      gap: 4px;
      color: var(--green);
      font-size: 12px;
      line-height: 1.45;
    }

    .kt-write-success strong {
      color: var(--green);
      font-size: 13px;
      font-weight: 780;
    }

    .message.error .bubble {
      border-color: var(--error-border);
      background: var(--error-soft);
    }

    .message.error .bridge-text,
    .bridge-error {
      color: var(--crimson);
    }

    .bridge-status {
      color: var(--green);
    }

    .bridge-thinking {
      color: var(--accent);
    }

    .toast-region {
      position: fixed;
      top: 18px;
      right: 18px;
      z-index: 120;
      display: grid;
      gap: 8px;
      pointer-events: none;
    }

    .toast {
      min-height: 38px;
      max-width: min(320px, calc(100vw - 36px));
      border-radius: 8px;
      background: rgba(20,20,19,.96);
      color: var(--ivory);
      display: flex;
      align-items: center;
      padding: 0 13px;
      box-shadow: var(--shadow-menu);
      opacity: 0;
      transform: translateY(-8px);
      transition: opacity .18s ease, transform .18s ease;
      font-size: 13px;
      font-weight: 650;
    }

    .toast.success {
      background: var(--success-soft);
      color: #49620f;
      box-shadow: inset 0 0 0 1px var(--success-border), var(--shadow-menu);
    }

    .toast.show {
      opacity: 1;
      transform: translateY(0);
    }

    .composer-wrap {
      padding: 12px 20px 20px;
      background: linear-gradient(to top, var(--bg) 78%, rgba(250,249,245,0));
      position: relative;
      z-index: 15;
      flex: 0 0 auto;
    }

    .composer {
      width: min(100%, var(--composer-max));
      margin: 0 auto;
      border-radius: 23px;
      background: rgba(250,249,245,.96);
      border: 1px solid var(--ring-color);
      box-shadow: 0 4px 24px rgba(0,0,0,.05), inset 0 0 0 1px rgba(255,255,255,.35);
      overflow: hidden;
    }

    .composer textarea {
      width: 100%;
      min-height: 74px;
      max-height: 210px;
      resize: none;
      border: 0;
      outline: 0;
      background: transparent;
      color: var(--fg);
      padding: 18px 18px 6px;
      font-size: 15.8px;
      line-height: 1.55;
    }

    .composer textarea::placeholder {
      color: var(--stone);
    }

    .composer-bar {
      min-height: 52px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 8px 10px 10px;
    }

    .composer-spacer {
      min-width: 1px;
      min-height: 1px;
    }

    .composer-left,
    .composer-right {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .scope-popup-btn,
    .chat-mode-btn {
      max-width: min(360px, 52vw);
      height: 38px;
      border-radius: 13px;
      background: transparent;
      color: var(--olive);
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 0 11px;
      font-size: 13px;
      font-weight: 650;
      transition: background .16s ease, color .16s ease, box-shadow .16s ease;
    }

    .chat-mode-btn {
      max-width: min(150px, 32vw);
    }

    .scope-popup-btn:hover,
    .scope-popup-btn[aria-expanded="true"],
    .chat-mode-btn:hover,
    .chat-mode-btn[aria-expanded="true"] {
      background: var(--sand);
      color: var(--near-black);
      box-shadow: inset 0 0 0 1px var(--border-subtle);
    }

    .chat-mode-btn.is-locked {
      opacity: .66;
      cursor: default;
    }

    .scope-popup-btn span,
    .chat-mode-btn span {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .scope-popup,
    .mode-popup {
      position: absolute;
      left: max(20px, calc((100% - var(--composer-max)) / 2));
      bottom: 82px;
      width: min(390px, calc(100vw - 40px));
      max-height: min(430px, 58vh);
      overflow: auto;
      border-radius: 18px;
      border: 1px solid var(--ring-color);
      background: var(--surface);
      box-shadow: var(--shadow-menu);
      padding: 12px;
      z-index: 72;
      animation: fadeUp .16s ease both;
    }

    .mode-popup {
      left: max(132px, calc((100% - var(--composer-max)) / 2 + 150px));
      width: min(300px, calc(100vw - 40px));
    }

    .scope-popup-head {
      display: grid;
      gap: 4px;
      padding: 6px 6px 10px;
      border-bottom: 1px solid var(--border-soft);
      margin-bottom: 6px;
    }

    .scope-popup-head strong {
      color: var(--near-black);
      font-size: 14px;
    }

    .scope-popup-head span,
    .scope-popup-empty {
      color: var(--stone);
      font-size: 12px;
      line-height: 1.4;
    }

    .scope-popup-list,
    .mode-popup-list {
      display: grid;
      gap: 6px;
    }

    .scope-option,
    .mode-option {
      width: 100%;
      min-height: 54px;
      border-radius: 13px;
      background: transparent;
      color: var(--charcoal);
      display: grid;
      grid-template-columns: 30px minmax(0, 1fr);
      gap: 9px;
      align-items: center;
      padding: 10px;
      text-align: left;
      transition: background .16s ease, color .16s ease, box-shadow .16s ease;
    }

    .mode-popup .mode-option {
      grid-template-columns: minmax(0, 1fr);
    }

    .scope-option:hover,
    .scope-option.active,
    .mode-option:hover,
    .mode-option.active {
      background: var(--sand);
      color: var(--near-black);
      box-shadow: inset 0 0 0 1px var(--border-subtle);
    }

    .scope-popup-list:has(.scope-option:hover, .scope-option:focus-visible) .scope-option:not(:hover):not(:focus-visible):not(.active),
    .mode-popup-list:has(.mode-option:hover, .mode-option:focus-visible) .mode-option:not(:hover):not(:focus-visible):not(.active) {
      color: var(--olive);
    }

    .scope-popup-list:has(.scope-option:hover, .scope-option:focus-visible) .scope-option:not(:hover):not(:focus-visible):not(.active) small,
    .mode-popup-list:has(.mode-option:hover, .mode-option:focus-visible) .mode-option:not(:hover):not(:focus-visible):not(.active) small {
      color: var(--stone);
    }

    .scope-option-icon {
      width: 30px;
      height: 30px;
      border-radius: 10px;
      background: var(--sand);
      color: var(--near-black);
      display: grid;
      place-items: center;
    }

    .scope-option strong,
    .scope-option small,
    .mode-option strong,
    .mode-option small {
      display: block;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .scope-option strong,
    .mode-option strong {
      font-size: 13px;
      color: inherit;
    }

    .scope-option small,
    .mode-option small {
      margin-top: 2px;
      color: var(--stone);
      font-size: 12px;
    }

    .send-btn {
      width: 38px;
      height: 38px;
      border-radius: 13px;
      background: var(--terracotta);
      color: var(--ivory);
      display: grid;
      place-items: center;
      box-shadow: 0 0 0 1px rgba(217,119,87,.24), rgba(217,119,87,.14) 0 8px 22px;
      transition: transform .12s ease, background .16s ease, opacity .16s ease;
    }

    .send-btn:hover {
      transform: translateY(-1px);
      background: var(--accent-2);
    }

    .send-btn.is-stop {
      background: var(--near-black);
      color: var(--ivory);
      box-shadow: 0 0 0 1px rgba(20,20,19,.18), rgba(20,20,19,.18) 0 8px 22px;
    }

    .send-btn.is-stop:hover {
      background: var(--charcoal);
    }

    .send-btn:disabled {
      opacity: .45;
      cursor: not-allowed;
      transform: none;
    }

    .composer-note {
      width: min(100%, var(--composer-max));
      margin: 8px auto 0;
      text-align: center;
      color: var(--stone);
      font-size: 12px;
    }

    .bridge-menu-section {
      padding: 12px;
      border-top: 1px solid var(--border-soft);
    }

    .auth-title {
      color: var(--near-black);
      font-family: var(--font-serif);
      font-size: 19px;
      font-weight: 500;
      margin-bottom: 2px;
    }

    .bridge-field {
      display: grid;
      gap: 6px;
      margin-top: 10px;
    }

    .bridge-field label {
      font-size: 12px;
      color: var(--olive);
      font-weight: 650;
    }

    .bridge-field input,
    .bridge-field select,
    .bridge-field textarea {
      width: 100%;
      border: 1px solid var(--ring-color);
      border-radius: 12px;
      background: var(--ivory);
      color: var(--near-black);
      outline: 0;
    }

    .bridge-field input,
    .bridge-field select {
      min-height: 38px;
      padding: 0 10px;
    }

    .bridge-field textarea {
      min-height: 118px;
      resize: vertical;
      padding: 10px 12px;
      line-height: 1.55;
    }

    .bridge-field input:focus,
    .bridge-field select:focus,
    .bridge-field textarea:focus {
      border-color: var(--focus);
      box-shadow: 0 0 0 3px rgba(44,132,219,.16);
    }

    .bridge-field-note {
      color: var(--stone);
      font-size: 12px;
      line-height: 1.4;
    }

    .inline-field {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 74px;
      gap: 8px;
      align-items: center;
    }

    .inline-action {
      min-height: 38px;
      --button-radius: 8px;
      --button-padding: 0 13px;
      font-weight: 650;
    }

    .inline-action:disabled {
      opacity: .55;
      cursor: wait;
    }

    .bridge-auth-actions {
      display: grid;
      grid-template-columns: 1fr;
      gap: 8px;
      margin-top: 10px;
    }

    .bridge-auth-actions button,
    .bridge-full-btn {
      min-height: 38px;
      --button-radius: 8px;
      --button-padding: 0 13px;
      font-weight: 700;
    }

    #backupRunBtn,
    #backupInstallScheduleBtn,
    .bridge-full-btn.save-permissions {
      --button-bg: var(--near-black);
      --button-fg: var(--ivory);
      --button-border: var(--muted);
      --button-bg-hover: var(--dark);
      --button-fg-hover: var(--ivory);
      --button-border-hover: var(--muted);
    }

    #backupRunBtn:active,
    #backupInstallScheduleBtn:active,
    .bridge-full-btn.save-permissions:active,
    .bridge-full-btn:active {
      transform: translateY(1px) scale(.99);
    }

    .bridge-full-btn.save-permissions:disabled {
      --button-bg: var(--sand);
      --button-fg: var(--stone);
      --button-border: var(--ring-color);
      --button-bg-hover: var(--sand);
      --button-fg-hover: var(--stone);
      --button-border-hover: var(--ring-color);
    }

    .bridge-auth-actions button[hidden],
    .auth-switch-row button[hidden],
    .bridge-field[hidden] {
      display: none;
    }

    .auth-switch-row {
      display: flex;
      justify-content: center;
      gap: 8px;
      margin-top: 4px;
    }

    .bridge-hint {
      margin: 8px 0 0;
      color: var(--stone);
      font-size: 12px;
      line-height: 1.45;
    }

    .bridge-link-btn {
      width: 100%;
      margin-top: 8px;
      min-height: 34px;
      --button-radius: 8px;
      --button-padding: 0 10px;
      font-weight: 650;
    }

    .bridge-link-btn.compact {
      width: auto;
      min-height: 30px;
      margin-top: 0;
    }

    #scopePanel #reload {
      margin-top: 16px;
    }

    .route-panel {
      height: calc(100dvh - 64px);
      overflow: auto;
      padding: clamp(22px, 4vw, 56px);
    }

    .route-inner {
      width: min(100%, 980px);
      margin: 0 auto;
      display: grid;
      gap: 18px;
    }

    .route-hero {
      border-radius: 16px;
      background: var(--surface);
      border: 1px solid var(--border-subtle);
      padding: clamp(22px, 4vw, 38px);
      box-shadow: none;
    }

    .route-back {
      min-height: 34px;
      --button-radius: 8px;
      --button-padding: 0 12px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin: 0 0 14px;
      font-size: 13px;
      font-weight: 700;
    }

    .route-back:active {
      transform: translateY(1px);
    }

    .route-kicker {
      display: inline-flex;
      align-items: center;
      min-height: 28px;
      padding: 0 10px;
      border-radius: 10px;
      background: var(--sand);
      color: var(--muted);
      font-size: 12px;
      font-weight: 700;
    }

    .route-hero h1 {
      margin: 12px 0 0;
      font-family: var(--font-serif);
      font-size: clamp(34px, 5vw, 58px);
      line-height: 1.08;
      font-weight: 500;
      color: var(--near-black);
    }

    .route-hero p {
      max-width: 720px;
      margin: 12px 0 0;
      color: var(--olive);
      line-height: 1.62;
      font-size: 16px;
    }

    .route-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(260px, .85fr);
      gap: 14px;
      align-items: start;
    }

    .route-grid.triage-grid {
      grid-template-columns: minmax(0, 1fr);
    }

    .route-card {
      border-radius: 12px;
      background: rgba(250,249,245,.78);
      border: 1px solid var(--border-subtle);
      padding: 18px;
      box-shadow: none;
    }

    .route-card h2 {
      margin: 0 0 4px;
      font-family: var(--font-serif);
      font-size: 22px;
      font-weight: 500;
      color: var(--near-black);
    }

    .settings-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 14px;
      align-items: stretch;
    }

    .settings-link {
      min-height: 168px;
      border-radius: 12px;
      border: 1px solid var(--border-subtle);
      background: rgba(250,249,245,.78);
      color: var(--charcoal);
      padding: 18px;
      text-align: left;
      display: grid;
      grid-template-rows: auto auto minmax(0, 1fr);
      gap: 10px;
      box-shadow: none;
      transition: background .16s ease, border-color .16s ease, color .16s ease;
    }

    .settings-link:hover {
      background: var(--sand);
      border-color: var(--border-hover);
    }

    .settings-link-icon {
      width: 42px;
      height: 42px;
      border-radius: 14px;
      background: var(--sand);
      color: var(--near-black);
      display: grid;
      place-items: center;
    }

    .settings-link strong {
      color: var(--near-black);
      font-size: 16px;
      line-height: 1.35;
    }

    .settings-link span:last-child {
      color: var(--olive);
      font-size: 13px;
      line-height: 1.55;
    }

    .qa-summary {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 16px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--border-soft);
      color: var(--olive);
    }

    .qa-summary strong {
      font-family: var(--font-serif);
      font-size: 36px;
      font-weight: 500;
      color: var(--near-black);
    }

    .qa-list {
      display: grid;
      gap: 10px;
      margin-top: 14px;
    }

    .qa-empty {
      color: var(--stone);
      line-height: 1.5;
    }

    .qa-item {
      border-radius: 12px;
      background: rgba(250,249,245,.7);
      border: 1px solid var(--border-subtle);
      padding: 13px;
    }

    .qa-item strong {
      display: block;
      color: var(--near-black);
      font-size: 14px;
      line-height: 1.4;
    }

    .qa-item p {
      margin: 7px 0 0;
      color: var(--olive);
      font-size: 13px;
      line-height: 1.45;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .qa-meta {
      margin-top: 8px;
      color: var(--stone);
      font-size: 12px;
    }

    .triage-form {
      display: grid;
      gap: 10px;
    }

    .triage-two {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 150px;
      gap: 10px;
    }

    .triage-status {
      min-height: 18px;
      color: var(--stone);
      font-size: 12px;
      line-height: 1.45;
    }

    .triage-list {
      display: grid;
      gap: 12px;
      margin-top: 14px;
    }

    .triage-filters {
      display: grid;
      grid-template-columns: 150px minmax(0, 1fr);
      gap: 8px;
      padding-top: 14px;
    }

    .triage-filters select,
    .triage-filters input {
      width: 100%;
      min-height: 36px;
      border-radius: 12px;
      border: 1px solid var(--ring-color);
      background: var(--ivory);
      color: var(--near-black);
      padding: 0 10px;
      outline: 0;
    }

    .triage-item {
      border-radius: 12px;
      background: rgba(250,249,245,.7);
      border: 1px solid var(--border-subtle);
      padding: 18px;
      display: grid;
      gap: 10px;
    }

    .triage-head {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: flex-start;
    }

    .triage-head div {
      min-width: 0;
      display: grid;
      gap: 3px;
    }

    .triage-head strong {
      color: var(--near-black);
      font-size: 14px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .triage-head span,
    .triage-meta {
      color: var(--stone);
      font-size: 12px;
      line-height: 1.4;
    }

    .triage-head b {
      flex: 0 0 auto;
      border-radius: 999px;
      padding: 5px 9px;
      background: var(--warning-soft);
      color: #7c5c22;
      font-size: 12px;
    }

    .triage-item p,
    .triage-content {
      margin: 0;
      color: var(--charcoal);
      line-height: 1.55;
      font-size: 15px;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }

    .triage-promote {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 8px;
      align-items: center;
    }

    .triage-target {
      width: 100%;
      min-height: 36px;
      border-radius: 12px;
      border: 1px solid var(--ring-color);
      background: var(--ivory);
      color: var(--near-black);
      padding: 0 10px;
      outline: 0;
    }

    .triage-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      flex-wrap: wrap;
    }

    .triage-edit-form {
      display: grid;
      gap: 10px;
      padding: 12px;
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      background: rgba(240,238,230,.72);
    }

    .triage-edit-form label {
      display: grid;
      gap: 5px;
      min-width: 0;
      color: var(--olive);
      font-size: 12px;
      font-weight: 700;
    }

    .triage-edit-form input,
    .triage-edit-form select,
    .triage-edit-form textarea {
      width: 100%;
      border-radius: 11px;
      border: 1px solid var(--ring-color);
      background: var(--ivory);
      color: var(--near-black);
      padding: 9px 10px;
      outline: 0;
      resize: vertical;
      font-weight: 500;
    }

    .triage-edit-form input:focus,
    .triage-edit-form select:focus,
    .triage-edit-form textarea:focus {
      border-color: var(--focus);
      box-shadow: 0 0 0 3px rgba(44,132,219,.16);
    }

    .triage-edit-content {
      min-height: 132px;
    }

    .triage-edit-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.2fr) minmax(0, .8fr);
      gap: 10px;
    }

    .triage-edit-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      flex-wrap: wrap;
    }

    .triage-item.is-editing .triage-content,
    .triage-item.is-editing .triage-meta,
    .triage-item.is-editing .triage-promote,
    .triage-item.is-editing .triage-actions {
      display: none;
    }

    .triage-edit,
    .triage-reject,
    .triage-withdraw {
      --button-bg: transparent;
      --button-fg: var(--near-black);
      --button-border: var(--near-black);
      --button-bg-hover: var(--near-black);
      --button-fg-hover: var(--ivory);
      --button-border-hover: var(--near-black);
    }

    .triage-delete {
      --button-bg: transparent;
      --button-fg: #9b3e36;
      --button-border: var(--error-border);
      --button-bg-hover: var(--near-black);
      --button-fg-hover: var(--ivory);
      --button-border-hover: var(--near-black);
    }

    .accounts-toolbar {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--border-soft);
    }

    .accounts-toolbar p {
      margin: 6px 0 0;
      color: var(--olive);
      line-height: 1.5;
      font-size: 13px;
    }

    .compact-action {
      width: auto;
      min-height: 34px;
      padding: 0 12px;
      white-space: nowrap;
    }

    .accounts-list {
      display: grid;
      gap: 12px;
      margin-top: 14px;
    }

    .account-item {
      border-radius: 12px;
      background: rgba(250,249,245,.7);
      border: 1px solid var(--border-subtle);
      padding: 14px;
      display: grid;
      gap: 12px;
    }

    .account-row-head,
    .account-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .account-name {
      min-width: 0;
      display: grid;
      gap: 3px;
    }

    .account-name strong,
    .account-name span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .account-name strong {
      color: var(--near-black);
      font-size: 15px;
    }

    .account-name span,
    .permission-note {
      color: var(--stone);
      font-size: 12px;
      line-height: 1.4;
    }

    .account-role {
      flex: 0 0 auto;
      border-radius: 999px;
      padding: 5px 9px;
      background: var(--info-soft);
      color: #3f607e;
      font-size: 12px;
      font-weight: 700;
    }

    .scope-checks {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 8px;
    }

    .scope-check {
      min-width: 0;
      border-radius: 13px;
      border: 1px solid var(--border-subtle);
      background: rgba(251,250,246,.62);
      padding: 10px;
      display: grid;
      grid-template-columns: 18px minmax(0, 1fr);
      gap: 5px 8px;
      align-items: start;
    }

    .scope-check input {
      margin: 2px 0 0;
      accent-color: var(--focus);
    }

    .scope-check span {
      color: var(--near-black);
      font-size: 13px;
      font-weight: 650;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .scope-check small {
      grid-column: 2;
      color: var(--stone);
      font-size: 12px;
      line-height: 1.35;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .route-grid.backup-grid {
      grid-template-columns: minmax(320px, .9fr) minmax(0, 1.1fr);
    }

    .backup-form {
      display: grid;
      gap: 10px;
    }

    .backup-clear-token {
      min-height: 34px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--olive);
      font-size: 13px;
      line-height: 1.35;
    }

    .backup-clear-token input {
      accent-color: var(--focus);
    }

    .backup-schedule-row {
      display: grid;
      grid-template-columns: minmax(92px, auto) minmax(0, 1fr);
      gap: 10px;
      align-items: center;
    }

    .backup-schedule-toggle {
      min-height: 30px;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 0;
      color: var(--charcoal);
      font-size: 12px;
      font-weight: 650;
    }

    .backup-schedule-toggle input {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      opacity: 0;
      pointer-events: none;
    }

    .switch-ui {
      width: 56px;
      height: 34px;
      border-radius: 999px;
      background: var(--sand);
      border: 1px solid var(--ring-color);
      position: relative;
      transition: background .2s ease, border-color .2s ease;
    }

    .switch-ui::after {
      content: "";
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: var(--white);
      box-shadow: rgba(20,20,19,.14) 0 1px 3px;
      position: absolute;
      top: 3px;
      left: 3px;
      transition: transform .4s cubic-bezier(.35,1.5,.6,1);
    }

    .backup-schedule-toggle input:checked + .switch-ui {
      background: var(--focus);
      border-color: var(--focus);
    }

    .backup-schedule-toggle input:checked + .switch-ui::after {
      transform: translateX(22px);
    }

    .backup-schedule-toggle input:focus-visible + .switch-ui {
      outline: 2px solid var(--focus);
      outline-offset: 3px;
    }

    .backup-status {
      min-height: 18px;
      color: var(--stone);
      font-size: 12px;
      line-height: 1.45;
    }

    .backup-actions {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin-top: 14px;
    }

    .backup-wide-action {
      grid-column: 1 / -1;
    }

    .backup-actions .bridge-full-btn:disabled {
      opacity: .56;
      cursor: wait;
    }

    .backup-result {
      min-height: 220px;
      margin: 14px 0 0;
      border-radius: 12px;
      border: 1px solid var(--border-subtle);
      background: rgba(250,249,245,.7);
      color: var(--charcoal);
      padding: 14px;
      white-space: pre-wrap;
      overflow: auto;
      font-family: var(--font-mono);
      font-size: 12px;
      line-height: 1.55;
    }

    .app-shell.sidebar-collapsed .brand-title,
    .app-shell.sidebar-collapsed .new-chat-label,
    .app-shell.sidebar-collapsed .nav-text,
    .app-shell.sidebar-collapsed .history,
    .app-shell.sidebar-collapsed .sidebar-section-title,
    .app-shell.sidebar-collapsed .user-meta,
    .app-shell.sidebar-collapsed .search-box {
      display: none;
    }

    .app-shell.sidebar-collapsed .sidebar-top {
      grid-template-columns: 42px;
      justify-content: center;
      padding-inline: 10px;
    }

    .app-shell.sidebar-collapsed .sidebar-top .brand {
      display: none;
    }

    .app-shell.sidebar-collapsed .sidebar-top .collapse-btn {
      display: inline-grid;
    }

    .app-shell.sidebar-collapsed .sidebar-main {
      padding-inline: 10px;
      overflow: hidden;
    }

    .app-shell.sidebar-collapsed .new-chat,
    .app-shell.sidebar-collapsed .nav-item {
      justify-content: center;
      padding-inline: 0;
      width: 42px;
      min-height: 42px;
    }

    .app-shell.sidebar-collapsed .sidebar-nav {
      justify-items: center;
    }

    .app-shell.sidebar-collapsed .sidebar-footer {
      grid-template-columns: 38px;
      justify-content: center;
      min-height: 62px;
      padding-inline: 10px;
      cursor: default;
    }

    .app-shell.sidebar-collapsed .account-chev {
      display: none;
    }

    .scrim {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(20,20,19,.28);
      z-index: 25;
    }

    .scrim.open {
      display: block;
    }

    @media (min-width: 1440px) {
      .thread {
        width: min(100%, 850px);
      }
      :root {
        --composer-max: 840px;
      }
    }

    @media (min-width: 1680px) {
      .app-shell {
        grid-template-columns: 320px minmax(0, 1fr);
      }
      .app-shell.sidebar-collapsed {
        grid-template-columns: 76px minmax(0, 1fr);
      }
    }

    @media (max-width: 1180px) {
      :root {
        --sidebar-w: 280px;
      }
    }

    @media (max-width: 900px) {
      .app-shell,
      .app-shell.sidebar-collapsed {
        grid-template-columns: 1fr;
      }

      .sidebar {
        position: fixed;
        top: 0;
        bottom: 0;
        left: 0;
        width: min(320px, 86vw);
        transform: translateX(-105%);
        transition: transform .24s ease;
        box-shadow: none;
      }

      .sidebar.mobile-open {
        transform: translateX(0);
      }

      .sidebar-top {
        grid-template-columns: 42px minmax(0, 1fr);
      }

      .sidebar .collapse-btn {
        display: none;
      }

      .app-shell.sidebar-collapsed .brand-title,
      .app-shell.sidebar-collapsed .new-chat-label,
      .app-shell.sidebar-collapsed .nav-text,
      .app-shell.sidebar-collapsed .history,
      .app-shell.sidebar-collapsed .sidebar-section-title,
      .app-shell.sidebar-collapsed .user-meta,
      .app-shell.sidebar-collapsed .usage-card,
      .app-shell.sidebar-collapsed .search-box {
        display: initial;
      }

      .app-shell.sidebar-collapsed .history,
      .app-shell.sidebar-collapsed .sidebar-nav {
        display: grid;
      }

      .app-shell.sidebar-collapsed .sidebar-top {
        grid-template-columns: 42px minmax(0, 1fr);
        justify-content: initial;
        padding: 10px 12px;
      }

      .app-shell.sidebar-collapsed .sidebar-top .brand {
        display: flex;
      }

      .app-shell.sidebar-collapsed .sidebar-top .collapse-btn {
        display: none;
      }

      .app-shell.sidebar-collapsed .new-chat,
      .app-shell.sidebar-collapsed .nav-item {
        justify-content: flex-start;
        padding-inline: 11px;
        width: 100%;
      }

      .app-shell.sidebar-collapsed .sidebar-main {
        overflow: auto;
      }

      .app-shell.sidebar-collapsed .sidebar-footer {
        grid-template-columns: 38px minmax(0, 1fr) 38px;
        justify-content: initial;
        min-height: 68px;
        padding: 10px 12px;
        cursor: pointer;
      }

      .app-shell.sidebar-collapsed .account-chev {
        display: grid;
      }

      .mobile-menu-btn,
      .mobile-only-close {
        display: inline-grid;
      }

      .topbar {
        justify-content: flex-start;
        padding-inline: 12px;
      }

      .top-title {
        flex: 1;
        max-width: none;
        padding-right: 38px;
      }

      .route-grid,
      .route-grid.triage-grid,
      .route-grid.backup-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-height: 720px) {
      .chat-area.is-empty .empty-state {
        min-height: auto;
        place-items: start center;
        padding-top: 10px;
        padding-bottom: 18px;
      }

      .chat-area.is-empty .welcome-mark {
        margin-bottom: 12px;
      }

      .chat-area.is-empty .welcome p {
        margin-top: 10px;
      }

      .chat-area.is-empty .prompt-grid {
        margin-top: 18px;
      }
    }

    @media (max-width: 744px) {
      .messages {
        padding-inline: 12px;
      }

      .prompt-grid {
        grid-template-columns: 1fr;
      }

      .message {
        grid-template-columns: 32px minmax(0, 1fr);
        gap: 10px;
      }

      .message.user {
        grid-template-columns: minmax(0, 1fr) 32px;
        gap: 10px;
      }

      .message.user .message-avatar {
        grid-column: 2;
      }

      .message.user .message-body {
        grid-column: 1;
        justify-self: end;
        max-width: 100%;
      }

      .message-avatar {
        width: 32px;
        height: 32px;
        border-radius: 11px;
        font-size: 18px;
      }

      .bubble {
        padding: 14px;
        border-radius: 17px;
      }

      .composer-wrap {
        padding: 10px 10px 14px;
      }

      .composer {
        border-radius: 20px;
      }

      .composer textarea {
        min-height: 68px;
        padding: 15px 14px 4px;
      }

      .triage-two,
      .triage-promote,
      .kt-draft-versions,
      .backup-schedule-row,
      .backup-actions {
        grid-template-columns: 1fr;
      }

      .triage-actions {
        justify-content: stretch;
      }

      .triage-actions .bridge-full-btn,
      .triage-promote .bridge-full-btn {
        width: 100%;
      }
    }

    @media (max-width: 430px) {
      .topbar {
        height: 58px;
      }

      .chat-area {
        height: calc(100dvh - 58px);
      }

      .messages {
        padding-top: 14px;
      }

      .welcome-mark {
        width: 46px;
        height: 46px;
        border-radius: 15px;
        font-size: 26px;
      }

      .welcome h1 {
        font-size: clamp(30px, 10vw, 42px);
      }

      .prompt-card {
        min-height: 92px;
        padding: 15px;
      }
    }

    @media (max-width: 360px) {
      .composer-bar {
        padding-inline: 8px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        animation-duration: .001ms !important;
        transition-duration: .001ms !important;
        scroll-behavior: auto !important;
      }
    }
  `;
}
