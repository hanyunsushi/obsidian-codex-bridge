import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const DEFAULT_VAULT = "/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault";
const PLUGIN_ID = "obsidian-codex-bridge";
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || process.env.CF_ACCOUNT_ID || "";
const apiToken = process.env.CLOUDFLARE_API_TOKEN || process.env.CF_API_TOKEN || "";
const bucket = process.env.CF_BACKUP_BUCKET || "obsidian-codex-bridge-backup";
const vaultRoot = process.env.VAULT_ROOT || DEFAULT_VAULT;
const keepLocal = process.env.KEEP_LOCAL_BACKUP === "1";
const dryRun = process.argv.includes("--dry-run");

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = error.status || 1;
});

async function main() {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\..+/, "Z");
  const archiveDir = path.join(os.tmpdir(), "obsidian-codex-bridge-backups");
  fs.mkdirSync(archiveDir, { recursive: true });
  const archive = path.join(archiveDir, `${PLUGIN_ID}-${stamp}.tar.gz`);
  const manifest = backupManifest();
  const existing = manifest.filter((item) => fs.existsSync(item.abs));
  if (!existing.length) throw new Error("No backup source files found.");

  createArchive({ archive, files: existing });
  const key = `${PLUGIN_ID}/${stamp}/${path.basename(archive)}`;
  console.log(`archive=${archive}`);
  console.log(`object=r2://${bucket}/${key}`);

  if (dryRun) {
    console.log("dry_run=true");
    return;
  }
  if (!accountId || !apiToken) {
    const missing = [
      accountId ? "" : "CLOUDFLARE_ACCOUNT_ID",
      apiToken ? "" : "CLOUDFLARE_API_TOKEN",
    ].filter(Boolean).join(", ");
    const error = new Error(`Missing Cloudflare credentials: ${missing}`);
    error.status = 2;
    throw error;
  }

  await ensureBucket(bucket);
  putObject({ bucket, key, archive });
  if (!keepLocal) fs.rmSync(archive, { force: true });
  console.log("backup=uploaded");
}

function backupManifest() {
  const pluginDir = path.join(vaultRoot, ".obsidian", "plugins", PLUGIN_ID);
  return [
    { rel: ".obsidian/plugins/obsidian-codex-bridge/bridge.sqlite", abs: path.join(pluginDir, "bridge.sqlite") },
    { rel: ".obsidian/plugins/obsidian-codex-bridge/data.json", abs: path.join(pluginDir, "data.json") },
    { rel: ".obsidian/community-plugins.json", abs: path.join(vaultRoot, ".obsidian", "community-plugins.json") },
    { rel: "dev/obsidian-codex-bridge.md", abs: path.join(vaultRoot, "dev", "obsidian-codex-bridge.md") },
    { rel: "repo/HEAD", abs: path.join(process.cwd(), ".git", "HEAD") },
  ];
}

function createArchive({ archive, files }) {
  const staging = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-backup-stage-"));
  try {
    for (const file of files) {
      const target = path.join(staging, file.rel);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(file.abs, target);
    }
    const result = spawnSync("tar", ["-czf", archive, "-C", staging, "."], { stdio: "inherit" });
    if (result.status !== 0) throw new Error("Failed to create backup archive.");
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
}

async function ensureBucket(name) {
  const list = await cloudflare(`/accounts/${accountId}/r2/buckets`, { method: "GET" });
  if ((list.result?.buckets || list.result || []).some((item) => item.name === name)) return;
  await cloudflare(`/accounts/${accountId}/r2/buckets`, {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

function putObject({ bucket, key, archive }) {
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
    stdio: "inherit",
    env: {
      ...process.env,
      CLOUDFLARE_ACCOUNT_ID: accountId,
      CLOUDFLARE_API_TOKEN: apiToken,
    },
  });
  if (result.status !== 0) throw new Error("Failed to upload backup archive to R2.");
}

async function cloudflare(endpoint, options = {}) {
  const res = await fetch(`https://api.cloudflare.com/client/v4${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiToken}`,
      ...(options.headers || {}),
    },
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || payload.success === false) {
    const message = payload.errors?.map((error) => error.message).filter(Boolean).join("; ") || res.statusText;
    throw new Error(`Cloudflare API failed: ${message}`);
  }
  return payload;
}
