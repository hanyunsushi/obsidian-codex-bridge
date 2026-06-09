import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const PLUGIN_ID = "obsidian-codex-bridge";

export async function runCloudflareBackup({
  accountId,
  apiToken,
  bucket,
  vaultRoot,
  repoPath,
  keepLocal = false,
  dryRun = false,
} = {}) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\..+/, "Z");
  const archiveDir = path.join(os.tmpdir(), "obsidian-codex-bridge-backups");
  fs.mkdirSync(archiveDir, { recursive: true });
  const archive = path.join(archiveDir, `${PLUGIN_ID}-${stamp}.tar.gz`);
  const key = `${PLUGIN_ID}/${stamp}/${path.basename(archive)}`;
  const object = `r2://${bucket}/${key}`;

  try {
    const files = backupManifest({ vaultRoot, repoPath }).filter((item) => fs.existsSync(item.abs));
    if (!files.length) throw Object.assign(new Error("No backup source files found."), { status: 500 });
    createArchive({ archive, files });

    if (dryRun) {
      return { ok: true, dryRun: true, archive, object, files: files.map((item) => item.rel) };
    }
    if (!accountId || !apiToken || !bucket) {
      throw Object.assign(new Error("Cloudflare Account ID, API Token, and bucket are required."), { status: 400 });
    }

    await ensureBucket({ accountId, apiToken, bucket });
    putObject({ accountId, apiToken, bucket, key, archive });
    return { ok: true, dryRun: false, archive: keepLocal ? archive : null, object, files: files.map((item) => item.rel) };
  } finally {
    if (!keepLocal && fs.existsSync(archive)) fs.rmSync(archive, { force: true });
  }
}

export function backupManifest({ vaultRoot, repoPath }) {
  const pluginDir = path.join(vaultRoot, ".obsidian", "plugins", PLUGIN_ID);
  const files = [
    { rel: ".obsidian/plugins/obsidian-codex-bridge/bridge.sqlite", abs: path.join(pluginDir, "bridge.sqlite") },
    { rel: ".obsidian/plugins/obsidian-codex-bridge/data.json", abs: path.join(pluginDir, "data.json") },
    { rel: ".obsidian/community-plugins.json", abs: path.join(vaultRoot, ".obsidian", "community-plugins.json") },
    { rel: "dev/obsidian-codex-bridge.md", abs: path.join(vaultRoot, "dev", "obsidian-codex-bridge.md") },
  ];
  if (repoPath) files.push({ rel: "repo/HEAD", abs: path.join(repoPath, ".git", "HEAD") });
  return files;
}

function createArchive({ archive, files }) {
  const staging = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-backup-stage-"));
  try {
    for (const file of files) {
      const target = path.join(staging, file.rel);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(file.abs, target);
    }
    const result = spawnSync("tar", ["-czf", archive, "-C", staging, "."], { stdio: "pipe", encoding: "utf8" });
    if (result.status !== 0) throw Object.assign(new Error(result.stderr || "Failed to create backup archive."), { status: 500 });
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
}

async function ensureBucket({ accountId, apiToken, bucket }) {
  const list = await cloudflare({ accountId, apiToken, endpoint: `/accounts/${accountId}/r2/buckets`, method: "GET" });
  const buckets = list.result?.buckets || list.result || [];
  if (buckets.some((item) => item.name === bucket)) return;
  await cloudflare({
    accountId,
    apiToken,
    endpoint: `/accounts/${accountId}/r2/buckets`,
    method: "POST",
    body: JSON.stringify({ name: bucket }),
  });
}

function putObject({ accountId, apiToken, bucket, key, archive }) {
  const result = spawnSync("npx", [
    "--yes",
    "wrangler",
    "r2",
    "object",
    "put",
    `${bucket}/${key}`,
    "--file",
    archive,
  ], {
    stdio: "pipe",
    encoding: "utf8",
    env: {
      ...process.env,
      CLOUDFLARE_ACCOUNT_ID: accountId,
      CLOUDFLARE_API_TOKEN: apiToken,
    },
  });
  if (result.status !== 0) {
    throw Object.assign(new Error(String(result.stderr || result.stdout || "Failed to upload backup archive to R2.").trim()), { status: 500 });
  }
}

async function cloudflare({ apiToken, endpoint, method, body }) {
  const res = await fetch(`https://api.cloudflare.com/client/v4${endpoint}`, {
    method,
    body,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiToken}`,
    },
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || payload.success === false) {
    const message = payload.errors?.map((error) => error.message).filter(Boolean).join("; ") || res.statusText;
    throw Object.assign(new Error(`Cloudflare API failed: ${message}`), { status: res.status || 500 });
  }
  return payload;
}
