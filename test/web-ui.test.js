import test from "node:test";
import assert from "node:assert/strict";
import { indexHtml } from "../src/web/index.js";
import { appJs } from "../src/web/app.js";
import { stylesCss } from "../src/web/styles.js";

test("web UI exposes Sub2-backed auth controls instead of local account wording", () => {
  const html = indexHtml();
  const js = appJs();

  assert.match(html, /Creeperxco 登录/);
  assert.match(html, /id="loginEmail"/);
  assert.match(html, /id="registerPanel" hidden/);
  assert.match(html, /id="verifyCode"/);
  assert.match(html, /id="sendVerifyCode"/);
  assert.match(html, /id="showRegister"/);
  assert.match(html, /id="showLogin"[^>]*hidden/);
  assert.match(html, /id="openSub2Register"/);
  assert.match(html, /id="totpPanel" hidden/);
  assert.match(js, /authMode: "login"/);
  assert.match(js, /setAuthMode/);
  assert.match(js, /\/api\/auth\/send-verify-code/);
  assert.match(js, /requires_2fa/);
  assert.doesNotMatch(html + js, /本地用户/);
  assert.doesNotMatch(html, />用户名</);
});

test("sidebar keeps one account entry and supports collapsed icon rail", () => {
  const html = indexHtml();
  const styles = stylesCss();

  assert.match(html, /id="sidebarFooter"[^>]*data-account-entry/);
  assert.match(html, /id="accountBtn"[^>]*aria-label="账号菜单"/);
  assert.doesNotMatch(html, /id="settingsBtn"/);
  assert.match(html, /id="collapseBtn"[^>]*aria-label="折叠侧边栏"[^>]*title="折叠侧边栏"/);
  assert.match(html, /data-view="chat"[^>]*title="聊天"/);
  assert.match(html, /data-view="scope"[^>]*title="知识范围"/);
  assert.match(html, /data-view="qa"[^>]*title="QA 沉淀"/);
  assert.doesNotMatch(html, /data-view="account"/);
  assert.doesNotMatch(html, /<span class="nav-text">用户<\/span>/);
  assert.match(styles, /app-shell\.sidebar-collapsed \.sidebar-footer/);
});

test("web UI declares every DOM id used by the app shell", () => {
  const html = indexHtml();
  const js = appJs();
  const ids = [...js.matchAll(/document\.getElementById\("([^"]+)"\)/g)].map((match) => match[1]);
  for (const id of new Set(ids)) {
    assert.match(html, new RegExp('id="' + id + '"'), "missing #" + id);
  }
});
