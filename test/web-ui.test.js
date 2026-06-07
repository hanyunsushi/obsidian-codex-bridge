import test from "node:test";
import assert from "node:assert/strict";
import { indexHtml } from "../src/web/index.js";
import { appJs } from "../src/web/app.js";

test("web UI exposes Sub2-backed auth controls instead of local account wording", () => {
  const html = indexHtml();
  const js = appJs();

  assert.match(html, /Creeperxco 登录/);
  assert.match(html, /id="loginEmail"/);
  assert.match(html, /id="verifyCode"/);
  assert.match(html, /id="sendVerifyCode"/);
  assert.match(html, /id="openSub2Register"/);
  assert.match(js, /\/api\/auth\/send-verify-code/);
  assert.match(js, /requires_2fa/);
  assert.doesNotMatch(html + js, /本地用户/);
  assert.doesNotMatch(html, />用户名</);
});
