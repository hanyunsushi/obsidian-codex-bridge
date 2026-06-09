import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

export const BACKUP_AGENT_LABEL = "com.hinaw.obsidian-codex-bridge.backup";

export function normalizeBackupSchedule(input = {}) {
  const time = String(input.time || "").trim();
  const match = time.match(/^(\d{1,2}):(\d{2})$/);
  const rawHour = match ? Number(match[1]) : Number(input.hour);
  const rawMinute = match ? Number(match[2]) : Number(input.minute);
  const hour = Number.isInteger(rawHour) && rawHour >= 0 && rawHour <= 23 ? rawHour : 3;
  const minute = Number.isInteger(rawMinute) && rawMinute >= 0 && rawMinute <= 59 ? rawMinute : 0;
  return {
    enabled: input.enabled === true,
    hour,
    minute,
  };
}

export function scheduleToTime(schedule = {}) {
  const normalized = normalizeBackupSchedule(schedule);
  return `${String(normalized.hour).padStart(2, "0")}:${String(normalized.minute).padStart(2, "0")}`;
}

export function backupScheduleInfo({ repoPath, schedule = {}, label = BACKUP_AGENT_LABEL } = {}) {
  const normalized = normalizeBackupSchedule(schedule);
  const launchAgentPath = defaultLaunchAgentPath(label);
  return {
    ...normalized,
    time: scheduleToTime(normalized),
    label,
    launchAgentPath,
    logPath: defaultLogPath(label),
    scriptPath: backupScriptPath(repoPath),
    installed: fs.existsSync(launchAgentPath),
  };
}

export function installBackupLaunchAgent({
  repoPath,
  schedule = {},
  label = BACKUP_AGENT_LABEL,
  nodePath = resolveNodeExecutable(),
  launchAgentPath = defaultLaunchAgentPath(label),
  logPath = defaultLogPath(label),
} = {}) {
  const normalized = normalizeBackupSchedule(schedule);
  const plist = buildLaunchAgentPlist({
    label,
    nodePath,
    repoPath,
    hour: normalized.hour,
    minute: normalized.minute,
    logPath,
  });
  fs.mkdirSync(path.dirname(launchAgentPath), { recursive: true });
  fs.writeFileSync(launchAgentPath, plist);

  const domain = `gui/${process.getuid?.() || os.userInfo().uid}`;
  spawnSync("launchctl", ["bootout", domain, launchAgentPath], { stdio: "ignore" });
  const bootstrap = spawnSync("launchctl", ["bootstrap", domain, launchAgentPath], { encoding: "utf8" });
  if (bootstrap.status !== 0) {
    throw Object.assign(new Error(String(bootstrap.stderr || bootstrap.stdout || "Failed to install launchd backup agent.").trim()), { status: 500 });
  }
  const enable = spawnSync("launchctl", ["enable", `${domain}/${label}`], { encoding: "utf8" });
  if (enable.status !== 0) {
    throw Object.assign(new Error(String(enable.stderr || enable.stdout || "Failed to enable launchd backup agent.").trim()), { status: 500 });
  }

  return {
    ...backupScheduleInfo({ repoPath, schedule: normalized, label }),
    launchAgentPath,
    logPath,
    installed: true,
  };
}

export function resolveNodeExecutable({
  execPath = process.execPath,
  candidates = ["/usr/local/bin/node", "/opt/homebrew/bin/node", "/usr/bin/node"],
  pathValue = process.env.PATH,
} = {}) {
  if (looksLikeNode(execPath) && canExecute(execPath)) return execPath;
  for (const dir of String(pathValue || "").split(path.delimiter).filter(Boolean)) {
    const candidate = path.join(dir, "node");
    if (looksLikeNode(candidate) && canExecute(candidate)) return candidate;
  }
  for (const candidate of candidates) {
    if (looksLikeNode(candidate) && canExecute(candidate)) return candidate;
  }
  return "node";
}

export function buildLaunchAgentPlist({ label, nodePath, repoPath, hour, minute, logPath }) {
  const scriptPath = backupScriptPath(repoPath);
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>${xmlEscape(label)}</string>
  <key>ProgramArguments</key>
  <array>
    <string>${xmlEscape(nodePath)}</string>
    <string>${xmlEscape(scriptPath)}</string>
    <string>--from-settings</string>
  </array>
  <key>StartCalendarInterval</key>
  <dict>
    <key>Hour</key>
    <integer>${Number(hour)}</integer>
    <key>Minute</key>
    <integer>${Number(minute)}</integer>
  </dict>
  <key>StandardOutPath</key>
  <string>${xmlEscape(logPath)}</string>
  <key>StandardErrorPath</key>
  <string>${xmlEscape(logPath)}</string>
  <key>RunAtLoad</key>
  <false/>
</dict>
</plist>
`;
}

function backupScriptPath(repoPath) {
  return path.join(String(repoPath || "/Users/hinaw/obsidian-codex-bridge"), "scripts", "cloudflare-backup.mjs");
}

function defaultLaunchAgentPath(label) {
  return path.join(os.homedir(), "Library", "LaunchAgents", `${label}.plist`);
}

function defaultLogPath(label) {
  return path.join(os.homedir(), "Library", "Logs", `${label}.log`);
}

function looksLikeNode(file) {
  const base = path.basename(String(file || "")).toLowerCase();
  return base === "node" || base === "node.exe";
}

function canExecute(file) {
  try {
    fs.accessSync(file, fs.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

function xmlEscape(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
