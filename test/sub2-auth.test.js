import test from "node:test";
import assert from "node:assert/strict";
import { loginWithSub2, registerWithSub2, verifySub2SSOTicket } from "../src/core/sub2-auth.js";

test("loginWithSub2 calls the Sub2 auth API and unwraps the standard response envelope", async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    return new Response(JSON.stringify({
      code: 0,
      message: "success",
      data: {
        access_token: "sub2-access",
        refresh_token: "sub2-refresh",
        expires_in: 3600,
        token_type: "Bearer",
        user: {
          id: 7,
          username: "hinaw",
          email: "hinaw@local",
          role: "admin",
          status: "active",
        },
      },
    }), { status: 200, headers: { "Content-Type": "application/json" } });
  };

  const result = await loginWithSub2({
    baseUrl: "http://127.0.0.1:8080",
    email: "hinaw@local",
    password: "secret-pass",
    fetchImpl,
  });

  assert.equal(calls[0].url, "http://127.0.0.1:8080/api/v1/auth/login");
  assert.deepEqual(JSON.parse(calls[0].options.body), {
    email: "hinaw@local",
    password: "secret-pass",
  });
  assert.equal(result.access_token, "sub2-access");
  assert.equal(result.user.email, "hinaw@local");
});

test("registerWithSub2 preserves Sub2 validation errors instead of creating a local account", async () => {
  const fetchImpl = async () => new Response(JSON.stringify({
    code: 400,
    reason: "EMAIL_VERIFY_REQUIRED",
    message: "邮箱验证码错误或缺失",
  }), { status: 400, headers: { "Content-Type": "application/json" } });

  await assert.rejects(
    () => registerWithSub2({
      baseUrl: "http://127.0.0.1:8080/api/v1",
      email: "new@local",
      password: "secret-pass",
      fetchImpl,
    }),
    /邮箱验证码错误或缺失/,
  );
});

test("registerWithSub2 treats non-zero Sub2 envelopes as bridge errors even when HTTP is 200", async () => {
  const fetchImpl = async () => new Response(JSON.stringify({
    code: 1001,
    message: "registration disabled",
  }), { status: 200, headers: { "Content-Type": "application/json" } });

  await assert.rejects(
    () => registerWithSub2({
      baseUrl: "http://127.0.0.1:8080/api/v1",
      email: "new@local",
      password: "secret-pass",
      fetchImpl,
    }),
    (error) => error.status === 400 && /registration disabled/.test(error.message),
  );
});

test("loginWithSub2 surfaces Sub2 2FA challenges for the UI", async () => {
  const fetchImpl = async () => new Response(JSON.stringify({
    code: 0,
    message: "success",
    data: {
      requires_2fa: true,
      temp_token: "temp-token",
      user_email_masked: "h***@local",
    },
  }), { status: 200, headers: { "Content-Type": "application/json" } });

  const result = await loginWithSub2({
    baseUrl: "http://127.0.0.1:8080/api/v1",
    email: "hinaw@local",
    password: "secret-pass",
    fetchImpl,
  });

  assert.equal(result.requires_2fa, true);
  assert.equal(result.temp_token, "temp-token");
});

test("verifySub2SSOTicket consumes a Sub2 SSO ticket and returns only the user snapshot", async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    return new Response(JSON.stringify({
      code: 0,
      message: "success",
      data: {
        user: {
          id: 7,
          username: "hinaw",
          email: "hinaw@local",
          role: "admin",
          status: "active",
        },
      },
    }), { status: 200, headers: { "Content-Type": "application/json" } });
  };

  const result = await verifySub2SSOTicket({
    baseUrl: "http://127.0.0.1:8080",
    ticket: " cpsso_ticket ",
    fetchImpl,
  });

  assert.equal(calls[0].url, "http://127.0.0.1:8080/api/v1/auth/creepee-sso/verify");
  assert.deepEqual(JSON.parse(calls[0].options.body), { ticket: "cpsso_ticket" });
  assert.equal(result.user.email, "hinaw@local");
  assert.equal(result.access_token, undefined);
  assert.equal(result.refresh_token, undefined);
});
