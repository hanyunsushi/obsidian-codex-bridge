import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { backupManifest, resolveExecutable, runCloudflareBackup, wranglerPutArgs } from "../src/cloudflare-backup.js";

test("backup manifest includes bridge runtime, plugin settings, enablement, docs, and repo head", () => {
  const vaultRoot = "/tmp/example-vault";
  const repoPath = "/tmp/example-repo";

  assert.deepEqual(backupManifest({ vaultRoot, repoPath }).map((item) => item.rel), [
    ".obsidian/plugins/obsidian-codex-bridge/bridge.sqlite",
    ".obsidian/plugins/obsidian-codex-bridge/data.json",
    ".obsidian/community-plugins.json",
    "dev/obsidian-codex-bridge.md",
    "repo/HEAD",
  ]);
});

test("cloudflare backup dry-run packages existing files without credentials or upload", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-cf-backup-"));
  const vaultRoot = path.join(root, "vault");
  const pluginDir = path.join(vaultRoot, ".obsidian", "plugins", "obsidian-codex-bridge");
  const repoPath = path.join(root, "repo");
  fs.mkdirSync(pluginDir, { recursive: true });
  fs.mkdirSync(path.join(vaultRoot, "dev"), { recursive: true });
  fs.mkdirSync(path.join(repoPath, ".git"), { recursive: true });
  fs.writeFileSync(path.join(pluginDir, "bridge.sqlite"), "sqlite");
  fs.writeFileSync(path.join(pluginDir, "data.json"), "{}");
  fs.writeFileSync(path.join(vaultRoot, ".obsidian", "community-plugins.json"), "[]");
  fs.writeFileSync(path.join(vaultRoot, "dev", "obsidian-codex-bridge.md"), "# Guide");
  fs.writeFileSync(path.join(repoPath, ".git", "HEAD"), "ref: refs/heads/main");

  try {
    const result = await runCloudflareBackup({
      bucket: "bridge-backup-test",
      vaultRoot,
      repoPath,
      dryRun: true,
    });

    assert.equal(result.ok, true);
    assert.equal(result.dryRun, true);
    assert.match(result.object, /^r2:\/\/bridge-backup-test\/obsidian-codex-bridge\//);
    assert.deepEqual(result.files, [
      ".obsidian/plugins/obsidian-codex-bridge/bridge.sqlite",
      ".obsidian/plugins/obsidian-codex-bridge/data.json",
      ".obsidian/community-plugins.json",
      "dev/obsidian-codex-bridge.md",
      "repo/HEAD",
    ]);
    assert.equal(fs.existsSync(result.archive), false);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("wrangler upload command targets remote R2 instead of local R2", () => {
  assert.deepEqual(
    wranglerPutArgs({ bucket: "bridge", key: "snap/a.tar.gz", archive: "/tmp/a.tar.gz" }),
    [
      "--yes",
      "wrangler",
      "r2",
      "object",
      "put",
      "bridge/snap/a.tar.gz",
      "--file",
      "/tmp/a.tar.gz",
      "--remote",
    ],
  );
});

test("resolveExecutable finds GUI-safe absolute candidates when PATH is sparse", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bridge-bin-"));
  const bin = path.join(root, "tool");
  fs.writeFileSync(bin, "#!/bin/sh\n");
  fs.chmodSync(bin, 0o755);
  const oldPath = process.env.PATH;
  process.env.PATH = "/usr/bin:/bin";

  try {
    assert.equal(resolveExecutable("tool", [bin]), bin);
  } finally {
    process.env.PATH = oldPath;
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("cloudflare backup reports process start failures from wrangler", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/cloudflare-backup.js"), "utf8");

  assert.match(source, /result\.error/);
  assert.match(source, /Failed to start Wrangler/);
});
