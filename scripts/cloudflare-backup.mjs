import { runCloudflareBackup } from "../src/cloudflare-backup.js";
import { mergeSettings } from "../src/core/config.js";
import { readSecret } from "../src/secret-store.js";
import fs from "node:fs";
import path from "node:path";

const DEFAULT_VAULT = "/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault";
const args = new Set(process.argv.slice(2));
const vaultRoot = process.env.VAULT_ROOT || DEFAULT_VAULT;
const fromSettings = args.has("--from-settings");
const settings = fromSettings ? readBackupSettings(vaultRoot) : null;
const cloudflareBackup = settings?.cloudflareBackup || {};

runCloudflareBackup({
  accountId: fromSettings ? cloudflareBackup.accountId : (process.env.CLOUDFLARE_ACCOUNT_ID || process.env.CF_ACCOUNT_ID || ""),
  apiToken: fromSettings ? readSecret({ service: cloudflareBackup.keychainService }) : (process.env.CLOUDFLARE_API_TOKEN || process.env.CF_API_TOKEN || ""),
  bucket: fromSettings ? cloudflareBackup.bucket : (process.env.CF_BACKUP_BUCKET || "obsidian-codex-bridge-backup"),
  vaultRoot,
  repoPath: fromSettings ? cloudflareBackup.repoPath : (process.env.REPO_ROOT || process.cwd()),
  keepLocal: process.env.KEEP_LOCAL_BACKUP === "1",
  dryRun: args.has("--dry-run"),
}).then((result) => {
  console.log(`time=${new Date().toISOString()}`);
  console.log(`archive=${result.archive || "cleaned"}`);
  console.log(`object=${result.object}`);
  if (result.dryRun) console.log("dry_run=true");
  else console.log("backup=uploaded");
}).catch((error) => {
  console.error(error.message || error);
  process.exitCode = error.status || 1;
});

function readBackupSettings(vaultRoot) {
  const dataPath = path.join(vaultRoot, ".obsidian", "plugins", "obsidian-codex-bridge", "data.json");
  const raw = fs.readFileSync(dataPath, "utf8");
  const data = JSON.parse(raw);
  return mergeSettings(data.settings || {});
}
