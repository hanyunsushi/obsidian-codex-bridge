import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("route awaits async handlers so errors become HTTP responses", () => {
  const source = fs.readFileSync(path.join(import.meta.dirname, "../src/main.js"), "utf8");

  assert.match(source, /return await this\.handleAuthRegister\(req, res\)/);
  assert.match(source, /return await this\.handleAuthLogin\(req, res\)/);
  assert.match(source, /return await this\.handleSettings\(req, res\)/);
  assert.match(source, /return await this\.handleAskStream\(req, res\)/);
  assert.match(source, /return await this\.handleRate\(req, res\)/);
});
