#!/usr/bin/env node
// Exercise the Kilo plugin hook contract locally without starting Kilo.
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pluginPath = path.join(root, ".kilo", "plugin", "monovie-safety-gate.js");
// Dynamic import requires a file:// URL on Windows (C:\ paths are not URL schemes).
const pluginModule = await import(pathToFileURL(pluginPath).href);
const hooks = await pluginModule.default.server({ directory: root, worktree: root });
const before = hooks["tool.execute.before"];
let passed = 0;

async function expectBlocked(label, tool, args) {
  await assert.rejects(() => before({ tool }, { args }), undefined, label);
  passed++;
  console.log(`PASS  blocked ${label}`);
}
async function expectAllowed(label, tool, args) {
  await before({ tool }, { args });
  passed++;
  console.log(`PASS  allowed ${label}`);
}

await expectBlocked("production deploy", "bash", { command: "vercel deploy --prod" });
await expectBlocked("destructive filesystem command", "bash", { command: "rm -rf ." });
await expectAllowed("normal build", "bash", { command: "npm run build" });
await expectAllowed("generated build cache cleanup", "bash", { command: "rm -rf .next/cache" });
await expectBlocked("read .env", "read", { filePath: ".env" });
await expectBlocked("edit .env.local", "edit", { filePath: "C:\\workspace\\.env.local" });
await expectBlocked("write .env.production", "write", { path: ".env.production" });
await expectBlocked("shell cat .env", "bash", { command: "cat .env" });
await expectAllowed("read .env.example", "read", { filePath: ".env.example" });
await expectAllowed("shell cat .env.local.example", "bash", { command: "cat .env.local.example" });

// Test: plugin must not depend on process.execPath to spawn the canonical hook.
// With the old code, setting process.execPath to a nonexistent path made the
// hook spawn fail and the command was blocked. With "node" hardcoded, pwd runs.
async function testSpawnUsesNode() {
  const originalExecPath = process.execPath;
  process.execPath = "nonexistent-path";
  try {
    await before({ tool: "bash" }, { args: { command: "pwd" } });
    passed++;
    console.log("PASS  pwd allowed even with non-Node process.execPath");
  } finally {
    process.execPath = originalExecPath;
  }
}

await testSpawnUsesNode();

console.log(`\nKilo plugin tests: ${passed}/11 passed`);
