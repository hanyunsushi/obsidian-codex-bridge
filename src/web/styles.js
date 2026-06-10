export function stylesCss() {
  return `
    :root {
      --bg: #f5f4ed;
      --surface: #faf9f5;
      --white: #ffffff;
      --fg: #141413;
      --dark: #30302e;
      --text: #4d4c48;
      --muted: #5e5d59;
      --faint: #87867f;
      --sand: #e8e6dc;
      --line: #f0eee6;
      --ring-color: #d1cfc5;
      --accent: #c96442;
      --accent-2: #d97757;
      --red: #b53333;
      --parchment: #f5f4ed;
      --ivory: #faf9f5;
      --sand-2: #f0eee6;
      --near-black: #141413;
      --charcoal: #4d4c48;
      --olive: #5e5d59;
      --stone: #87867f;
      --silver: #b0aea5;
      --terracotta: #c96442;
      --crimson: #b53333;
      --focus: #3898ec;
      --green: #64735b;
      --border: #f0eee6;
      --border-soft: #f0eee6;
      --ring: #d1cfc5;
      --shadow-soft: rgba(20,20,19,.055) 0 12px 42px;
      --shadow-menu: rgba(20,20,19,.14) 0 22px 60px;
      --font-serif: Georgia, "Times New Roman", serif;
      --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      --radius-sm: 8px;
      --radius-md: 12px;
      --radius-lg: 18px;
      --radius-xl: 28px;
      --sidebar-w: 292px;
      --composer-max: 840px;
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

    button:focus-visible,
    input:focus-visible,
    textarea:focus-visible,
    select:focus-visible {
      outline: 3px solid rgba(56, 152, 236, .24);
      outline-offset: 2px;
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
      border-right: 1px solid var(--sand);
      background: rgba(250,249,245,.9);
      backdrop-filter: blur(18px);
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
      box-shadow: inset 0 0 0 1px rgba(209, 207, 197, .72);
    }

    .icon-btn:active,
    .pill-btn:active,
    .mini-pill:active,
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
      background: var(--near-black);
      color: var(--ivory);
      display: grid;
      place-items: center;
      font-size: 19px;
      font-weight: 500;
      box-shadow: 0 0 0 1px rgba(20,20,19,.1), rgba(20,20,19,.08) 0 6px 16px;
      flex: 0 0 auto;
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
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0 12px;
      border-radius: 13px;
      background: var(--near-black);
      color: var(--ivory);
      box-shadow: 0 0 0 1px rgba(20,20,19,.12);
      transition: transform .12s ease, background .16s ease;
    }

    .new-chat:hover {
      transform: translateY(-1px);
      background: #242421;
    }

    .search-box {
      margin-top: 12px;
      position: relative;
    }

    .search-box input {
      width: 100%;
      height: 40px;
      border-radius: 12px;
      border: 1px solid var(--sand);
      background: rgba(250,249,245,.7);
      color: var(--near-black);
      padding: 0 12px 0 38px;
      outline: none;
      transition: border .16s ease, box-shadow .16s ease, background .16s ease;
    }

    .search-box input:focus {
      border-color: var(--focus);
      box-shadow: 0 0 0 3px rgba(56,152,236,.16);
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
      background: var(--sand-2);
      color: var(--near-black);
    }

    .nav-item.active {
      background: var(--line);
      color: var(--near-black);
      box-shadow: inset 0 0 0 1px rgba(209,207,197,.7);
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
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 8px;
      align-items: center;
      padding: 3px 4px 3px 10px;
    }

    .history-row:hover {
      background: var(--sand-2);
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
      background: rgba(181,51,51,.08);
      color: var(--crimson);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0 9px;
      font-size: 12px;
      font-weight: 600;
      line-height: 1;
      white-space: nowrap;
      transition: background .16s ease, color .16s ease, transform .12s ease, box-shadow .16s ease;
    }

    .history-delete:hover {
      background: rgba(181,51,51,.14);
      color: var(--crimson);
    }

    .history-delete.is-confirming {
      background: rgba(181,51,51,.16);
      color: var(--crimson);
      box-shadow: inset 0 0 0 1px rgba(181,51,51,.2);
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
      background: rgba(241,236,226,.72);
    }

    .avatar {
      width: 38px;
      height: 38px;
      border-radius: 13px;
      background: var(--near-black);
      color: var(--ivory);
      display: grid;
      place-items: center;
      font-size: 18px;
    }

    .avatar-btn {
      border: 0;
      cursor: pointer;
      transition: transform .12s ease, box-shadow .16s ease;
    }

    .avatar-btn:hover {
      box-shadow: 0 0 0 1px rgba(20,20,19,.18), rgba(20,20,19,.08) 0 8px 20px;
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
      background: var(--sand-2);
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
      border-bottom: 1px solid rgba(232,230,220,.78);
      background: rgba(245,244,237,.82);
      backdrop-filter: blur(18px);
      display: grid;
      grid-template-columns: minmax(220px, auto) minmax(0, 1fr) auto;
      align-items: center;
      gap: 12px;
      padding: 0 16px;
      position: relative;
      z-index: 20;
    }

    .mobile-menu-btn,
    .mobile-only-close {
      display: none;
    }

    .model-select {
      position: relative;
      justify-self: start;
    }

    .model-trigger {
      min-height: 40px;
      max-width: 320px;
      border-radius: 14px;
      background: rgba(250,249,245,.78);
      color: var(--near-black);
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      column-gap: 8px;
      align-items: center;
      padding: 7px 11px 7px 12px;
      text-align: left;
      transition: background .16s ease, box-shadow .16s ease;
    }

    .model-trigger:hover {
      background: rgba(250,249,245,.96);
      box-shadow: inset 0 0 0 1px var(--sand);
    }

    .model-name,
    .model-caption {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .model-name {
      font-weight: 650;
      font-size: 14px;
    }

    .model-caption {
      grid-column: 1;
      color: var(--stone);
      font-size: 12px;
    }

    .model-menu {
      position: absolute;
      top: calc(100% + 8px);
      width: 300px;
      border-radius: 18px;
      background: var(--surface);
      border: 1px solid var(--sand);
      box-shadow: var(--shadow-menu);
      display: none;
      overflow: hidden;
      z-index: 80;
    }

    .account-menu {
      position: fixed;
      width: 320px;
      border-radius: 18px;
      background: var(--surface);
      border: 1px solid var(--sand);
      box-shadow: var(--shadow-menu);
      display: none;
      overflow: hidden;
      z-index: 80;
    }

    .model-menu.open,
    .account-menu.open {
      display: block;
      animation: fadeUp .16s ease both;
    }

    .model-option {
      width: 100%;
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 5px 10px;
      padding: 12px;
      background: transparent;
      text-align: left;
      color: var(--charcoal);
      border-bottom: 1px solid var(--border-soft);
    }

    .model-option:last-child {
      border-bottom: 0;
    }

    .model-option:hover,
    .model-option.active {
      background: var(--sand-2);
    }

    .model-option strong {
      color: var(--near-black);
      font-size: 14px;
    }

    .model-option p {
      grid-column: 1 / -1;
      margin: 0;
      color: var(--olive);
      font-size: 13px;
      line-height: 1.4;
    }

    .model-badge {
      align-self: start;
      border-radius: 999px;
      background: rgba(201,100,66,.12);
      color: var(--accent);
      font-size: 11px;
      padding: 4px 8px;
      white-space: nowrap;
    }

    .top-title {
      justify-self: center;
      min-width: 0;
      text-align: center;
      color: var(--stone);
      font-size: 14px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: min(420px, 44vw);
    }

    .top-actions {
      justify-self: end;
      display: flex;
      align-items: center;
      gap: 6px;
      position: relative;
    }

    .pill-btn {
      min-height: 38px;
      border-radius: 12px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 0 12px;
      background: var(--sand);
      color: var(--charcoal);
      box-shadow: 0 0 0 1px var(--ring-color);
      transition: transform .12s ease, background .16s ease;
    }

    .pill-btn:hover {
      transform: translateY(-1px);
      background: #f0eee6;
    }

    .share-btn {
      background: var(--terracotta);
      color: var(--ivory);
      box-shadow: 0 0 0 1px rgba(201,100,66,.18), rgba(201,100,66,.16) 0 8px 22px;
    }

    .share-btn:hover {
      background: var(--accent-2);
      color: var(--ivory);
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
      background: var(--near-black);
      color: var(--ivory);
      display: grid;
      place-items: center;
      margin: 0 auto 18px;
      font-size: 31px;
      box-shadow: rgba(20,20,19,.11) 0 14px 38px;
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
      border-radius: 14px;
      background: rgba(250,249,245,.72);
      border: 1px solid var(--line);
      padding: 16px;
      box-shadow: none;
      color: var(--near-black);
      transition: transform .16s ease, background .16s ease, box-shadow .16s ease;
    }

    .prompt-card:hover {
      transform: translateY(-2px);
      background: var(--surface);
      box-shadow: rgba(20,20,19,.035) 0 12px 28px;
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
      background: var(--dark);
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
      background: var(--near-black);
      color: var(--ivory);
      display: grid;
      place-items: center;
      font-size: 20px;
      font-weight: 500;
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
      border-radius: 20px;
      padding: 16px 18px;
      background: var(--surface);
      border: 1px solid var(--line);
      box-shadow: rgba(20,20,19,.025) 0 4px 18px;
    }

    .message.user .bubble {
      background: var(--sand);
      border-color: var(--ring-color);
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

    .tool-btn {
      height: 30px;
      min-width: 30px;
      border-radius: 9px;
      background: transparent;
      color: var(--stone);
      display: inline-grid;
      place-items: center;
      padding: 0 8px;
      font-size: 12px;
    }

    .tool-btn:hover {
      background: var(--sand-2);
      color: var(--near-black);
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
      gap: 10px;
      color: var(--accent);
      max-width: 100%;
    }

    .thinking-word {
      color: var(--accent);
      font-size: 13px;
      line-height: 1.2;
      font-weight: 650;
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

    .rating-row button {
      width: 30px;
      height: 30px;
      border-radius: 10px;
      background: var(--line);
      color: var(--olive);
      transition: background .16s ease, color .16s ease, transform .12s ease;
    }

    .rating-row button.preview,
    .rating-row button.active {
      background: var(--accent);
      color: var(--ivory);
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
      border: 1px solid rgba(201,100,66,.18);
      background: rgba(232,230,220,.46);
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
      border-radius: 10px;
      padding: 0 11px;
      font-size: 12px;
      font-weight: 700;
      white-space: nowrap;
      transition: transform .12s ease, background .16s ease, color .16s ease;
    }

    .qa-confirm-actions button:active {
      transform: scale(.97);
    }

    .qa-confirm-yes {
      background: var(--terracotta);
      color: var(--ivory);
      box-shadow: 0 0 0 1px rgba(201,100,66,.18);
    }

    .qa-confirm-yes:hover {
      background: var(--accent-2);
    }

    .qa-confirm-no {
      background: transparent;
      color: var(--olive);
      box-shadow: inset 0 0 0 1px var(--ring-color);
    }

    .qa-confirm.is-done {
      border-color: rgba(100,115,91,.24);
      background: rgba(100,115,91,.09);
    }

    .message.error .bubble {
      border-color: rgba(181,51,51,.22);
      background: rgba(181,51,51,.07);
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
      border-radius: 13px;
      background: rgba(25,24,22,.94);
      color: var(--ivory);
      display: flex;
      align-items: center;
      padding: 0 13px;
      box-shadow: rgba(20,20,19,.16) 0 14px 38px;
      opacity: 0;
      transform: translateY(-8px);
      transition: opacity .18s ease, transform .18s ease;
      font-size: 13px;
      font-weight: 650;
    }

    .toast.success {
      background: rgba(47,57,43,.96);
    }

    .toast.show {
      opacity: 1;
      transform: translateY(0);
    }

    .composer-wrap {
      padding: 12px 20px 20px;
      background: linear-gradient(to top, var(--bg) 78%, rgba(245,244,237,0));
      position: relative;
      z-index: 15;
      flex: 0 0 auto;
    }

    .policy-menu {
      position: absolute;
      right: max(20px, calc((100% - var(--composer-max)) / 2));
      bottom: 86px;
      width: min(340px, calc(100vw - 40px));
      border-radius: 18px;
      background: var(--surface);
      border: 1px solid var(--sand);
      box-shadow: var(--shadow-menu);
      padding: 14px;
      z-index: 70;
      animation: fadeUp .16s ease both;
    }

    .policy-menu strong {
      display: block;
      font-family: var(--font-serif);
      font-size: 19px;
      font-weight: 500;
      color: var(--near-black);
      margin-bottom: 7px;
    }

    .policy-menu p {
      margin: 8px 0 0;
      color: var(--olive);
      font-size: 13px;
      line-height: 1.48;
    }

    .policy-menu[hidden] {
      display: none;
    }

    .composer {
      width: min(100%, var(--composer-max));
      margin: 0 auto;
      border-radius: 23px;
      background: rgba(250,249,245,.96);
      border: 1px solid var(--sand);
      box-shadow: rgba(20,20,19,.08) 0 18px 52px, inset 0 0 0 1px rgba(255,255,255,.35);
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

    .composer-left,
    .composer-right {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .mini-pill {
      height: 36px;
      border-radius: 12px;
      background: transparent;
      color: var(--olive);
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 0 10px;
      font-size: 13px;
      transition: background .16s ease, color .16s ease, transform .12s ease;
    }

    .mini-pill:hover {
      background: var(--sand-2);
      color: var(--near-black);
    }

    .mini-pill[aria-expanded="true"] {
      background: rgba(201,100,66,.12);
      color: var(--accent);
    }

    .send-btn {
      width: 38px;
      height: 38px;
      border-radius: 13px;
      background: var(--terracotta);
      color: var(--ivory);
      display: grid;
      place-items: center;
      box-shadow: 0 0 0 1px rgba(201,100,66,.18), rgba(201,100,66,.18) 0 8px 22px;
      transition: transform .12s ease, background .16s ease, opacity .16s ease;
    }

    .send-btn:hover {
      transform: translateY(-1px);
      background: var(--accent-2);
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
      border: 1px solid var(--sand);
      border-radius: 12px;
      background: var(--surface);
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
      box-shadow: 0 0 0 3px rgba(56,152,236,.14);
    }

    .inline-field {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 74px;
      gap: 8px;
      align-items: center;
    }

    .inline-action {
      min-height: 38px;
      border-radius: 12px;
      background: var(--sand);
      color: var(--near-black);
      box-shadow: inset 0 0 0 1px var(--ring-color);
      font-weight: 650;
      transition: transform .12s ease, background .16s ease;
    }

    .inline-action:hover,
    .bridge-auth-actions .secondary:hover,
    .bridge-full-btn.secondary:hover {
      background: #f0eee6;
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
      border-radius: 12px;
      background: var(--near-black);
      color: var(--ivory);
      font-weight: 700;
      transition: transform .12s ease, background .16s ease, color .16s ease, opacity .16s ease;
    }

    .bridge-auth-actions button {
      transition: transform .12s ease, background .16s ease;
    }

    .bridge-auth-actions button:hover {
      background: #292622;
    }

    .bridge-auth-actions .secondary,
    .bridge-full-btn.secondary {
      background: var(--sand);
      color: var(--near-black);
      box-shadow: inset 0 0 0 1px var(--ring-color);
    }

    #triageReloadBtn,
    #backupRunBtn,
    #backupInstallScheduleBtn,
    .bridge-full-btn.save-permissions {
      background: var(--terracotta);
      color: var(--ivory);
      box-shadow: 0 0 0 1px rgba(201,100,66,.18), rgba(201,100,66,.14) 0 8px 22px;
    }

    #triageReloadBtn:hover,
    #backupRunBtn:hover,
    #backupInstallScheduleBtn:hover,
    .bridge-full-btn.save-permissions:hover {
      background: var(--accent-2);
      color: var(--ivory);
    }

    #triageReloadBtn:active,
    #backupRunBtn:active,
    #backupInstallScheduleBtn:active,
    .bridge-full-btn.save-permissions:active,
    .bridge-full-btn:active {
      transform: translateY(1px) scale(.99);
    }

    .bridge-full-btn.save-permissions:disabled {
      background: var(--sand);
      color: var(--stone);
      box-shadow: inset 0 0 0 1px var(--ring-color);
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
      border-radius: 11px;
      background: transparent;
      color: var(--accent);
      font-weight: 650;
      transition: background .16s ease, color .16s ease;
    }

    .bridge-link-btn:hover {
      background: rgba(201,100,66,.09);
      color: #9c4f34;
    }

    .bridge-link-btn.compact {
      width: auto;
      padding: 0 10px;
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
      border-radius: 26px;
      background: var(--surface);
      border: 1px solid var(--line);
      padding: clamp(22px, 4vw, 38px);
      box-shadow: rgba(20,20,19,.025) 0 4px 18px;
    }

    .route-kicker {
      display: inline-flex;
      align-items: center;
      min-height: 28px;
      padding: 0 10px;
      border-radius: 10px;
      background: rgba(201,100,66,.12);
      color: var(--accent);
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
      grid-template-columns: minmax(320px, .86fr) minmax(0, 1.14fr);
    }

    .route-card {
      border-radius: 20px;
      background: rgba(250,249,245,.78);
      border: 1px solid var(--line);
      padding: 18px;
      box-shadow: rgba(20,20,19,.035) 0 10px 32px;
    }

    .route-card h2 {
      margin: 0 0 4px;
      font-family: var(--font-serif);
      font-size: 22px;
      font-weight: 500;
      color: var(--near-black);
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
      border-radius: 14px;
      background: rgba(255,255,255,.54);
      border: 1px solid var(--border-soft);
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

    .triage-agent-card {
      min-height: 520px;
      display: grid;
      grid-template-rows: auto minmax(220px, 1fr) auto;
      gap: 12px;
      overflow: hidden;
    }

    .triage-chat-shell {
      padding: 0;
      background: rgba(247,243,234,.72);
      border-color: rgba(230,222,208,.82);
    }

    .triage-agent-head {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 18px 12px;
      border-bottom: 1px solid var(--border-soft);
      background: rgba(251,250,246,.72);
    }

    .triage-agent-avatar {
      width: 42px;
      height: 42px;
      border-radius: 15px;
      background: var(--near-black);
      color: var(--ivory);
      display: grid;
      place-items: center;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0;
    }

    .triage-agent-head h2 {
      margin: 0;
    }

    .triage-agent-head p {
      margin: 3px 0 0;
      color: var(--stone);
      font-size: 12px;
    }

    .triage-agent-thread {
      min-height: 0;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 16px 18px 8px;
    }

    .triage-agent-message {
      max-width: min(680px, 92%);
      border-radius: 20px;
      border: 1px solid var(--border-soft);
      padding: 14px 16px;
      background: var(--ivory);
      box-shadow: rgba(20,20,19,.025) 0 4px 18px;
      display: grid;
      gap: 5px;
    }

    .triage-agent-message.user {
      justify-self: end;
      background: var(--sand);
      border-color: rgba(209,207,197,.82);
      border-bottom-right-radius: 7px;
      align-self: flex-end;
    }

    .triage-agent-message.agent {
      justify-self: start;
      border-bottom-left-radius: 7px;
      align-self: flex-start;
    }

    .triage-agent-message strong {
      color: var(--near-black);
      font-size: 13px;
    }

    .triage-agent-message p {
      margin: 0;
      color: var(--charcoal);
      font-size: 14px;
      line-height: 1.55;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }

    .triage-agent-message small {
      color: var(--green);
      font-size: 12px;
    }

    .triage-agent-form {
      display: grid;
      gap: 0;
    }

    .triage-agent-composer {
      margin: 0 18px 18px;
      border-radius: 22px;
      background: rgba(250,249,245,.96);
      border: 1px solid var(--sand);
      box-shadow: rgba(20,20,19,.08) 0 18px 52px, inset 0 0 0 1px rgba(255,255,255,.35);
      overflow: hidden;
    }

    .triage-agent-composer textarea {
      width: 100%;
      min-height: 72px;
      max-height: 180px;
      resize: none;
      border: 0;
      outline: 0;
      background: transparent;
      color: var(--near-black);
      padding: 16px 16px 4px;
      line-height: 1.55;
    }

    .triage-agent-composer textarea::placeholder {
      color: var(--stone);
    }

    .triage-agent-actions {
      min-height: 50px;
      display: flex;
      justify-content: space-between;
      gap: 10px;
      align-items: center;
      padding: 8px 10px 10px 14px;
    }

    .triage-send-btn {
      width: 38px;
      height: 38px;
      border-radius: 14px;
      display: grid;
      place-items: center;
      background: var(--terracotta);
      color: var(--ivory);
      box-shadow: 0 0 0 1px rgba(201,100,66,.18), rgba(201,100,66,.16) 0 8px 22px;
      transition: transform .12s ease, background .16s ease;
    }

    .triage-send-btn:not(:disabled):hover {
      background: var(--accent-2);
    }

    .triage-send-btn:disabled {
      cursor: not-allowed;
      opacity: .38;
    }

    .triage-send-btn:not(:disabled):active {
      transform: translateY(1px) scale(.98);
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

    .triage-item {
      border-radius: 16px;
      background: rgba(255,255,255,.54);
      border: 1px solid var(--border-soft);
      padding: 14px;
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
      background: rgba(201,100,66,.1);
      color: var(--accent);
      font-size: 12px;
    }

    .triage-item p {
      margin: 0;
      color: var(--charcoal);
      line-height: 1.55;
      font-size: 14px;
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
      border: 1px solid var(--border);
      background: var(--ivory);
      color: var(--near-black);
      padding: 0 10px;
      outline: 0;
    }

    .triage-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }

    .model-empty {
      padding: 12px;
      color: var(--stone);
      font-size: 13px;
      line-height: 1.45;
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
      border-radius: 16px;
      background: rgba(255,255,255,.54);
      border: 1px solid var(--border-soft);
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
      background: rgba(201,100,66,.1);
      color: var(--accent);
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
      border: 1px solid var(--border-soft);
      background: rgba(251,250,246,.62);
      padding: 10px;
      display: grid;
      grid-template-columns: 18px minmax(0, 1fr);
      gap: 5px 8px;
      align-items: start;
    }

    .scope-check input {
      margin: 2px 0 0;
      accent-color: var(--accent);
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
      accent-color: var(--accent);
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
      width: 34px;
      height: 20px;
      border-radius: 999px;
      background: var(--sand);
      border: 1px solid var(--ring-color);
      position: relative;
      transition: background .16s ease, border-color .16s ease;
    }

    .switch-ui::after {
      content: "";
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--white);
      box-shadow: rgba(20,20,19,.14) 0 1px 3px;
      position: absolute;
      top: 2px;
      left: 2px;
      transition: transform .16s ease;
    }

    .backup-schedule-toggle input:checked + .switch-ui {
      background: var(--terracotta);
      border-color: var(--terracotta);
    }

    .backup-schedule-toggle input:checked + .switch-ui::after {
      transform: translateX(14px);
    }

    .backup-schedule-toggle input:focus-visible + .switch-ui {
      outline: 3px solid rgba(56, 152, 236, .24);
      outline-offset: 2px;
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
      border-radius: 16px;
      border: 1px solid var(--border-soft);
      background: rgba(255,255,255,.56);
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
        box-shadow: rgba(20,20,19,.18) 12px 0 60px;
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
        grid-template-columns: auto minmax(0, 1fr) auto;
        padding-inline: 12px;
      }

      .top-title {
        display: none;
      }

      .share-btn span {
        display: none;
      }

      .model-trigger {
        max-width: calc(100vw - 138px);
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
      .model-caption,
      .mini-pill span.optional,
      .top-actions .pill-btn {
        display: none;
      }

      .messages {
        padding-inline: 12px;
      }

      .prompt-grid {
        grid-template-columns: 1fr;
      }

      .message,
      .message.user {
        grid-template-columns: 32px minmax(0, 1fr);
        gap: 10px;
      }

      .message.user .message-avatar {
        grid-column: 1;
      }

      .message.user .message-body {
        grid-column: 2;
        justify-self: stretch;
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

      .composer-left {
        gap: 2px;
      }

      .mini-pill {
        padding: 0 8px;
      }

      .triage-two,
      .triage-promote,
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

      .model-trigger {
        min-height: 38px;
        border-radius: 12px;
        padding-inline: 10px;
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
      .model-name {
        max-width: 128px;
      }
      .composer-bar {
        padding-inline: 8px;
      }
      .mini-pill {
        width: 34px;
        padding: 0;
        justify-content: center;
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
