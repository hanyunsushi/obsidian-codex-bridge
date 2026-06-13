import http from "node:http";
import https from "node:https";

export const DEFAULT_SUB2_BASE_URL = "http://127.0.0.1:8080/api/v1";

export async function loginWithSub2({ baseUrl, email, password, turnstileToken, fetchImpl }) {
  return requestSub2({
    baseUrl,
    path: "/auth/login",
    body: compactObject({
      email: normalizeEmail(email),
      password,
      turnstile_token: turnstileToken,
    }),
    fetchImpl,
  });
}

export async function login2FAWithSub2({ baseUrl, tempToken, totpCode, fetchImpl }) {
  return requestSub2({
    baseUrl,
    path: "/auth/login/2fa",
    body: compactObject({
      temp_token: tempToken,
      totp_code: totpCode,
    }),
    fetchImpl,
  });
}

export async function registerWithSub2({
  baseUrl,
  email,
  password,
  verifyCode,
  turnstileToken,
  promoCode,
  invitationCode,
  affCode,
  fetchImpl,
}) {
  return requestSub2({
    baseUrl,
    path: "/auth/register",
    body: compactObject({
      email: normalizeEmail(email),
      password,
      verify_code: normalizeText(verifyCode),
      turnstile_token: turnstileToken,
      promo_code: normalizeText(promoCode),
      invitation_code: normalizeText(invitationCode),
      aff_code: normalizeText(affCode),
    }),
    fetchImpl,
  });
}

export async function sendVerifyCodeWithSub2({ baseUrl, email, turnstileToken, fetchImpl }) {
  return requestSub2({
    baseUrl,
    path: "/auth/send-verify-code",
    body: compactObject({
      email: normalizeEmail(email),
      turnstile_token: turnstileToken,
    }),
    fetchImpl,
  });
}

export async function fetchSub2Me({ baseUrl, accessToken, fetchImpl }) {
  return requestSub2({
    baseUrl,
    path: "/auth/me",
    method: "GET",
    accessToken,
    fetchImpl,
  });
}

export async function logoutWithSub2({ baseUrl, refreshToken, fetchImpl }) {
  if (!refreshToken) return { ok: true };
  return requestSub2({
    baseUrl,
    path: "/auth/logout",
    body: { refresh_token: refreshToken },
    fetchImpl,
  });
}

export async function verifySub2SSOTicket({ baseUrl, ticket, fetchImpl }) {
  return requestSub2({
    baseUrl,
    path: "/auth/creepee-sso/verify",
    body: { ticket: normalizeText(ticket) },
    fetchImpl,
  });
}

export function normalizeSub2BaseUrl(baseUrl) {
  const text = String(baseUrl || DEFAULT_SUB2_BASE_URL).trim().replace(/\/+$/, "");
  if (!text) return DEFAULT_SUB2_BASE_URL;
  return text.endsWith("/api/v1") ? text : `${text}/api/v1`;
}

async function requestSub2({ baseUrl, path, body, method = "POST", accessToken, fetchImpl }) {
  const url = `${normalizeSub2BaseUrl(baseUrl)}${path}`;
  const headers = { "Content-Type": "application/json", "Accept-Language": "zh-CN" };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const res = fetchImpl ? await fetchImpl(url, {
    method,
    headers,
    body: method === "GET" ? undefined : JSON.stringify(body || {}),
  }) : await nodeRequest(url, {
    method,
    headers,
    body: method === "GET" ? undefined : JSON.stringify(body || {}),
  });
  const payload = await readPayload(res);
  const data = unwrapSub2Payload(payload, res);
  return data;
}

function nodeRequest(url, { method, headers, body }) {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const client = target.protocol === "https:" ? https : http;
    const req = client.request(target, {
      method,
      headers: {
        ...headers,
        ...(body ? { "Content-Length": Buffer.byteLength(body) } : {}),
      },
      timeout: 30000,
    }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => {
        text += chunk;
      });
      res.on("end", () => {
        resolve({
          ok: res.statusCode >= 200 && res.statusCode < 300,
          status: res.statusCode || 0,
          statusText: res.statusMessage || "",
          text: async () => text,
        });
      });
    });
    req.on("timeout", () => {
      req.destroy(new Error("Sub2 request timed out."));
    });
    req.on("error", reject);
    if (body) req.write(body);
    req.end();
  });
}

async function readPayload(res) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

function unwrapSub2Payload(payload, res) {
  const isEnvelope = payload && typeof payload === "object" && "code" in payload;
  if (res.ok && (!isEnvelope || payload.code === 0)) {
    return isEnvelope ? payload.data : payload;
  }

  const message = payload?.message || payload?.error || res.statusText || "Sub2 request failed";
  const error = new Error(message);
  error.status = res.ok ? 400 : (res.status || 500);
  error.reason = payload?.reason;
  error.metadata = payload?.metadata;
  throw error;
}

function compactObject(input) {
  return Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined && value !== null && value !== ""));
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function normalizeText(value) {
  return String(value || "").trim();
}
