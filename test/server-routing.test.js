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
  assert.match(source, /return await this\.handleAdminUsers\(req, res\)/);
  assert.match(source, /return await this\.handleAdminUserPermissions\(req, res\)/);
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

test("admin user permission routes require Sub2 admin role and ask requests enforce scope access", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");

  assert.match(source, /requireAdminUser\(req\)/);
  assert.match(source, /handleAdminUsers/);
  assert.match(source, /handleAdminUserPermissions/);
  assert.match(source, /assertUserCanAccessScope\(\{ user, state: this\.getState\(\), settings, scopeId: scope\.id \}\)/);
});
