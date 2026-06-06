import fs from "node:fs";

const file = process.argv[2];
const id = process.argv[3];
const current = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : [];
if (!Array.isArray(current)) throw new Error("community-plugins.json must be an array");
if (!current.includes(id)) current.push(id);
fs.writeFileSync(file, `${JSON.stringify(current, null, 2)}\n`);
