import esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

await esbuild.build({
  entryPoints: [path.join(root, "src/main.js")],
  bundle: true,
  platform: "node",
  format: "cjs",
  target: "node18",
  external: ["obsidian", "node:sqlite"],
  outfile: path.join(dist, "main.js"),
  footer: { js: "module.exports = module.exports.default;" },
  logLevel: "info",
});

for (const name of ["manifest.json", "styles.css"]) {
  fs.copyFileSync(path.join(root, name), path.join(dist, name));
}

const assets = path.join(root, "src/web/assets");
if (fs.existsSync(assets)) {
  fs.cpSync(assets, path.join(dist, "assets"), { recursive: true });
}
