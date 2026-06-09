import { spawnSync } from "node:child_process";

export function readSecret({ service, account = "default" }) {
  const result = spawnSync("security", ["find-generic-password", "-a", account, "-s", service, "-w"], { encoding: "utf8" });
  if (result.status !== 0) return "";
  return String(result.stdout || "").trim();
}

export function writeSecret({ service, account = "default", value }) {
  const secret = String(value || "");
  if (!secret) return false;
  const result = spawnSync("security", ["add-generic-password", "-a", account, "-s", service, "-w", secret, "-U"], { encoding: "utf8" });
  if (result.status !== 0) {
    throw Object.assign(new Error(String(result.stderr || "Failed to write secret to Keychain.").trim()), { status: 500 });
  }
  return true;
}

export function deleteSecret({ service, account = "default" }) {
  const result = spawnSync("security", ["delete-generic-password", "-a", account, "-s", service], { encoding: "utf8" });
  return result.status === 0;
}
