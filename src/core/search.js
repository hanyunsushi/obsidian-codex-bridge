import fs from "node:fs";
import path from "node:path";
import { vaultRelative } from "./scope.js";

const SKIP_DIRS = new Set([".git", ".obsidian", "node_modules", ".trash", ".DS_Store"]);

export function searchMarkdownScope({ scope, question, settings }) {
  const files = listMarkdownFiles(scope.scopeRoot);
  const tokens = tokenize(question);
  const scored = files
    .map((file) => scoreFile({ file, scope, tokens, settings }))
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, settings.retrieval.maxFiles);

  let total = 0;
  return scored.map((item) => {
    const remaining = Math.max(0, settings.retrieval.maxTotalChars - total);
    const excerpt = item.excerpt.slice(0, remaining);
    total += excerpt.length;
    return { ...item, excerpt };
  }).filter((item) => item.excerpt.length > 0);
}

function listMarkdownFiles(root) {
  if (!fs.existsSync(root)) return [];
  const output = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (SKIP_DIRS.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
        output.push(full);
      }
    }
  };
  walk(root);
  return output;
}

function scoreFile({ file, scope, tokens, settings }) {
  const raw = fs.readFileSync(file, "utf8");
  const rel = vaultRelative(scope.vaultRoot, file);
  const haystack = `${rel}\n${raw}`.toLowerCase();
  const score = tokens.reduce((sum, token) => {
    const needle = token.toLowerCase();
    let hits = 0;
    let index = haystack.indexOf(needle);
    while (index >= 0 && hits < 8) {
      hits += 1;
      index = haystack.indexOf(needle, index + needle.length);
    }
    return sum + hits;
  }, 0);
  if (score <= 0) return null;
  return {
    path: rel,
    score,
    excerpt: excerpt(raw, tokens, settings.retrieval.maxCharsPerFile),
  };
}

function tokenize(input) {
  const text = String(input || "");
  const ascii = text.match(/[a-zA-Z0-9_]{2,}/g) || [];
  const zhChunks = text.match(/[\u4e00-\u9fff]{2,}/g) || [];
  const grams = [];
  for (const chunk of zhChunks) {
    if (chunk.length <= 4) {
      grams.push(chunk);
      continue;
    }
    for (let i = 0; i < chunk.length - 1; i += 1) {
      grams.push(chunk.slice(i, i + 2));
    }
  }
  return [...new Set([...ascii, ...zhChunks, ...grams])].slice(0, 40);
}

function excerpt(text, tokens, limit) {
  if (text.length <= limit) return text;
  const lower = text.toLowerCase();
  const positions = tokens
    .map((token) => lower.indexOf(token.toLowerCase()))
    .filter((index) => index >= 0)
    .sort((a, b) => a - b);
  const center = positions[0] || 0;
  const start = Math.max(0, center - Math.floor(limit / 3));
  return text.slice(start, start + limit);
}
