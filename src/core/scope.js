import path from "node:path";

export function resolveScope(settings, scopeId, vaultRoot) {
  const scope = settings.scopes.find((item) => item.id === scopeId);
  if (!scope) {
    throw Object.assign(new Error(`Unknown scope: ${scopeId}`), { status: 404 });
  }

  const root = path.resolve(vaultRoot);
  const scopeRoot = path.resolve(root, scope.path || ".");
  if (!isInside(root, scopeRoot)) {
    throw Object.assign(new Error("Scope path escapes vault root"), { status: 400 });
  }

  return {
    ...scope,
    vaultRoot: root,
    scopeRoot,
  };
}

export function isInside(parent, child) {
  const relative = path.relative(path.resolve(parent), path.resolve(child));
  return relative === "" || (!!relative && !relative.startsWith("..") && !path.isAbsolute(relative));
}

export function vaultRelative(vaultRoot, absolutePath) {
  return path.relative(path.resolve(vaultRoot), path.resolve(absolutePath)).split(path.sep).join("/");
}
