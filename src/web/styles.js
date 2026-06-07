export function stylesCss() {
  return `:root {
  color-scheme: light;
  --bg: #f7f5ef;
  --surface: #fffdf8;
  --surface-2: #f0ede4;
  --text: #25221d;
  --muted: #777067;
  --soft: #a69d90;
  --line: #ded8cc;
  --line-strong: #c9c0b4;
  --accent: #c96442;
  --accent-strong: #9f4429;
  --accent-soft: #f3dfd4;
  --green: #246b4a;
  --red: #a33b2f;
  --shadow: 0 24px 70px rgba(65, 52, 38, 0.12);
}

* { box-sizing: border-box; }

html,
body {
  margin: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

body {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.62), rgba(255, 255, 255, 0)),
    var(--bg);
  color: var(--text);
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  letter-spacing: 0;
}

button,
input,
select,
textarea {
  font: inherit;
  letter-spacing: 0;
}

button {
  border: 0;
  cursor: pointer;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.56;
}

.app-shell {
  width: 100vw;
  height: 100dvh;
  display: grid;
  grid-template-columns: 304px minmax(0, 1fr);
  gap: 18px;
  padding: 18px;
  overflow: hidden;
}

.sidebar,
.chat-shell {
  min-height: 0;
  border: 1px solid rgba(201, 192, 180, 0.72);
  background: rgba(255, 253, 248, 0.88);
  box-shadow: var(--shadow);
}

.sidebar {
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  overflow: hidden auto;
}

.brand {
  display: grid;
  grid-template-columns: 42px 1fr;
  align-items: center;
  gap: 12px;
  padding: 4px 0 10px;
}

.brand-mark {
  width: 42px;
  height: 42px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  background: var(--text);
  color: var(--surface);
  font-size: 13px;
  font-weight: 800;
}

.eyebrow {
  margin: 0 0 4px;
  color: var(--accent-strong);
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
}

h1,
h2,
h3,
p {
  margin: 0;
}

h1 {
  font-size: 22px;
  line-height: 1.08;
}

.auth-card,
.control-card {
  border: 1px solid var(--line);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.58);
  padding: 13px;
}

.section-head {
  min-height: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--muted);
  font-size: 12px;
  font-weight: 800;
}

.user-panel {
  display: grid;
  grid-template-columns: 38px 1fr;
  align-items: center;
  gap: 10px;
  padding: 10px 0 2px;
}

.avatar {
  width: 38px;
  height: 38px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  background: var(--accent-soft);
  color: var(--accent-strong);
  font-weight: 900;
}

.user-panel strong {
  display: block;
  font-size: 14px;
}

.user-panel p,
.microcopy,
.scope-hint {
  color: var(--muted);
  font-size: 12px;
  line-height: 1.45;
}

.auth-form,
.field {
  display: grid;
  gap: 7px;
}

.auth-form {
  padding-top: 8px;
}

label {
  color: var(--muted);
  font-size: 12px;
  font-weight: 800;
}

input,
select,
textarea {
  width: 100%;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.86);
  color: var(--text);
  outline: none;
}

input,
select {
  min-height: 38px;
  padding: 8px 10px;
}

input:focus,
select:focus,
textarea:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(201, 100, 66, 0.13);
}

.auth-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  padding-top: 2px;
}

.auth-actions button,
.composer button,
.ghost-button {
  min-height: 38px;
  border-radius: 8px;
  padding: 8px 12px;
  font-weight: 800;
  transition: transform 160ms ease, background 160ms ease, border-color 160ms ease;
}

.auth-actions button:active,
.composer button:active,
.ghost-button:active,
.link-button:active {
  transform: translateY(1px);
}

.auth-actions button,
.composer button {
  background: var(--text);
  color: var(--surface);
}

.ghost-button {
  border: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.68);
  color: var(--text);
}

.ghost-button:hover {
  border-color: var(--line-strong);
  background: #fff;
}

.ghost-button.full {
  width: 100%;
  margin-top: 10px;
}

.link-button {
  min-height: 28px;
  padding: 4px 0;
  background: transparent;
  color: var(--accent-strong);
  font-size: 12px;
  font-weight: 800;
}

.control-card {
  display: grid;
  gap: 10px;
}

.chat-shell {
  border-radius: 8px;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  overflow: hidden;
}

.chat-top {
  min-height: 86px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 20px 24px;
  border-bottom: 1px solid var(--line);
  background: rgba(255, 253, 248, 0.76);
}

.chat-top h2 {
  max-width: 780px;
  font-size: clamp(20px, 2.2vw, 30px);
  line-height: 1.18;
  font-weight: 760;
}

.status {
  min-width: 94px;
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 8px 11px;
  background: rgba(255, 255, 255, 0.7);
  color: var(--muted);
  text-align: center;
  font-size: 13px;
  font-weight: 800;
}

.status.ok { color: var(--green); }
.status.error { color: var(--red); }

.messages {
  min-height: 0;
  overflow: auto;
  padding: 24px max(24px, 7vw);
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.empty-state {
  width: min(620px, 100%);
  margin: auto;
  text-align: center;
  color: var(--muted);
}

.empty-kicker {
  display: inline-flex;
  margin-bottom: 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.62);
  color: var(--accent-strong);
  font-size: 12px;
  font-weight: 800;
}

.empty-state h3 {
  margin-bottom: 10px;
  color: var(--text);
  font-size: clamp(26px, 4vw, 44px);
  line-height: 1.08;
  font-weight: 760;
}

.empty-state p {
  line-height: 1.7;
}

.message {
  display: grid;
  grid-template-columns: 86px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

.role {
  position: sticky;
  top: 0;
  color: var(--soft);
  font-size: 12px;
  font-weight: 900;
  text-transform: uppercase;
}

.bubble {
  max-width: 860px;
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 16px 17px;
  background: rgba(255, 255, 255, 0.74);
}

.message.user .bubble {
  background: var(--surface-2);
}

.message.error .bubble {
  border-color: rgba(163, 59, 47, 0.28);
  color: var(--red);
  background: rgba(163, 59, 47, 0.07);
}

.body {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.7;
}

.sources {
  margin-top: 12px;
  border-top: 1px solid var(--line);
  padding-top: 10px;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.55;
}

.rating {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 13px;
  color: var(--muted);
  font-size: 12px;
  font-weight: 800;
}

.star {
  width: 32px;
  height: 32px;
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 0;
  background: rgba(255, 255, 255, 0.75);
  color: var(--soft);
  font-size: 17px;
}

.star:hover,
.star.is-active {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent-strong);
}

.rating-note {
  color: var(--green);
  font-weight: 700;
}

.composer {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 86px;
  gap: 10px;
  padding: 16px max(24px, 7vw) 18px;
  border-top: 1px solid var(--line);
  background: rgba(255, 253, 248, 0.9);
}

.composer textarea {
  resize: none;
  max-height: 180px;
  min-height: 46px;
  padding: 13px 14px;
  line-height: 1.45;
}

.composer button {
  min-height: 46px;
}

@media (max-width: 900px) {
  body {
    overflow: auto;
  }

  .app-shell {
    height: auto;
    min-height: 100dvh;
    grid-template-columns: 1fr;
    padding: 10px;
    overflow: visible;
  }

  .sidebar {
    overflow: visible;
  }

  .chat-shell {
    min-height: 72dvh;
  }

  .chat-top {
    align-items: flex-start;
    flex-direction: column;
    padding: 16px;
  }

  .messages {
    padding: 18px 14px;
  }

  .message {
    grid-template-columns: 1fr;
    gap: 7px;
  }

  .role {
    position: static;
  }

  .bubble {
    max-width: 100%;
  }

  .composer {
    grid-template-columns: 1fr;
    padding: 12px;
  }
}
`;
}
