import { runCloudflareBackup } from "../src/cloudflare-backup.js";

const DEFAULT_VAULT = "/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault";

runCloudflareBackup({
  accountId: process.env.CLOUDFLARE_ACCOUNT_ID || process.env.CF_ACCOUNT_ID || "",
  apiToken: process.env.CLOUDFLARE_API_TOKEN || process.env.CF_API_TOKEN || "",
  bucket: process.env.CF_BACKUP_BUCKET || "obsidian-codex-bridge-backup",
  vaultRoot: process.env.VAULT_ROOT || DEFAULT_VAULT,
  repoPath: process.env.REPO_ROOT || process.cwd(),
  keepLocal: process.env.KEEP_LOCAL_BACKUP === "1",
  dryRun: process.argv.includes("--dry-run"),
}).then((result) => {
  console.log(`archive=${result.archive || "cleaned"}`);
  console.log(`object=${result.object}`);
  if (result.dryRun) console.log("dry_run=true");
  else console.log("backup=uploaded");
}).catch((error) => {
  console.error(error.message || error);
  process.exitCode = error.status || 1;
});
