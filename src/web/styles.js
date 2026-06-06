export function stylesCss() {
  return `:root {
  color-scheme: light;
  --bg: #f7f7f4;
  --text: #111827;
  --muted: #667085;
  --line: #d7d9d2;
  --panel: #ffffff;
  --accent: #f38020;
  --accent-dark: #c75d0c;
  --green: #15803d;
  --red: #b42318;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
.shell {
  width: min(1180px, calc(100vw - 32px));
  margin: 0 auto;
  padding: 24px 0;
}
.topbar {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 16px;
  padding: 0 0 18px;
  border-bottom: 1px solid var(--line);
}
.eyebrow {
  margin: 0 0 4px;
  color: var(--accent-dark);
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
}
h1 { margin: 0; font-size: 30px; line-height: 1.1; letter-spacing: 0; }
.status {
  min-width: 112px;
  padding: 8px 10px;
  border: 1px solid var(--line);
  border-radius: 8px;
  text-align: center;
  color: var(--muted);
  background: #fff;
}
.workspace {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 16px;
  padding-top: 16px;
  min-height: calc(100vh - 130px);
}
.panel {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 8px;
}
.side {
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: fit-content;
}
label {
  color: var(--muted);
  font-size: 12px;
  font-weight: 700;
}
input, select, textarea {
  width: 100%;
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 10px 11px;
  font: inherit;
  background: #fff;
  color: var(--text);
}
textarea {
  resize: vertical;
  min-height: 72px;
}
button {
  border: 1px solid var(--accent-dark);
  border-radius: 8px;
  padding: 10px 13px;
  background: var(--accent);
  color: #111;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}
button:disabled { opacity: .55; cursor: not-allowed; }
.hint {
  color: var(--muted);
  font-size: 13px;
  line-height: 1.5;
  padding-top: 6px;
}
.chat {
  min-height: 100%;
  display: grid;
  grid-template-rows: 1fr auto;
  overflow: hidden;
}
.messages {
  padding: 16px;
  overflow: auto;
}
.message {
  border-bottom: 1px solid var(--line);
  padding: 14px 0;
}
.message:first-child { padding-top: 0; }
.role {
  color: var(--muted);
  font-size: 12px;
  font-weight: 800;
  margin-bottom: 8px;
  text-transform: uppercase;
}
.body {
  white-space: pre-wrap;
  line-height: 1.65;
}
.sources {
  margin-top: 10px;
  color: var(--muted);
  font-size: 13px;
}
.rating {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
}
.star {
  border-color: var(--line);
  background: #fff;
  color: #111;
  width: 36px;
  height: 36px;
  padding: 0;
}
.star:hover, .star.is-active {
  border-color: var(--accent-dark);
  background: #ffe2c4;
}
.composer {
  display: grid;
  grid-template-columns: 1fr 92px;
  gap: 10px;
  padding: 14px;
  border-top: 1px solid var(--line);
  background: #fbfbf8;
}
.error { color: var(--red); }
.ok { color: var(--green); }
@media (max-width: 820px) {
  .shell { width: min(100vw - 20px, 680px); padding: 12px 0; }
  .topbar { align-items: start; flex-direction: column; }
  .workspace { grid-template-columns: 1fr; min-height: auto; }
  .composer { grid-template-columns: 1fr; }
}
`;
}
