import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("route awaits async handlers so errors become HTTP responses", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");

  assert.match(source, /return await this\.handleAuthRegister\(req, res\)/);
  assert.match(source, /return await this\.handleAuthLogin\(req, res\)/);
  assert.match(source, /return await this\.handleAuthSendVerifyCode\(req, res\)/);
  assert.match(source, /return await this\.handleAuthLogin2FA\(req, res\)/);
  assert.match(source, /return await this\.handleSettings\(req, res\)/);
  assert.match(source, /return await this\.handleAskStream\(req, res\)/);
  assert.match(source, /return await this\.handleRate\(req, res\)/);
});

test("auth routes are backed by Sub2 instead of local password handlers", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");

  assert.match(source, /loginWithSub2/);
  assert.match(source, /registerWithSub2/);
  assert.match(source, /sendVerifyCodeWithSub2/);
  assert.match(source, /createSub2UserSession/);
  assert.doesNotMatch(source, /createUser\(this\.getState/);
  assert.doesNotMatch(source, /loginUser\(this\.getState/);
});
