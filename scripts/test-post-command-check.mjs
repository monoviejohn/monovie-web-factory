#!/usr/bin/env node
// Regression tests for the Monovie post-command-check hook.
// Usage: node scripts/test-post-command-check.mjs
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const factoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const hook = ".agents/hooks/post-command-check.mjs";

const cases = [
  // ---- must ALLOW (no warnings) ----
  ["allow", { toolCall: { args: { CommandLine: "npm run build" } }, toolResult: { output: "Build succeeded.", exitCode: 0 } }],
  ["allow", { toolCall: { args: { CommandLine: "git status" } }, toolResult: { output: "On branch main", exitCode: 0 } }],
  ["allow", { toolCall: { args: { CommandLine: "echo hello" } }, output: "hello", exitCode: 0 }],
  // ---- must WARN: non-zero exit code ----
  ["warn", { toolCall: { args: { CommandLine: "npm test" } }, toolResult: { output: "Tests passed", exitCode: 1 } }],
  // ---- must WARN: error patterns in output ----
  ["warn", { toolCall: { args: { CommandLine: "npm install" } }, toolResult: { output: "npm ERR! code E404", exitCode: 1 } }],
  ["warn", { toolCall: { args: { CommandLine: "node app.js" } }, toolResult: { output: "Error: Cannot find module 'foo'", exitCode: 1 } }],
  ["warn", { toolCall: { args: { CommandLine: "curl https://example.com" } }, toolResult: { output: "fatal: connection refused", exitCode: 1 } }],
  ["warn", { toolCall: { args: { CommandLine: "psql -c 'SELECT 1'" } }, toolResult: { output: "permission denied", exitCode: 1 } }],
  // ---- must WARN: sensitive data in output ----
  ["warn", { toolCall: { args: { CommandLine: "cat config.txt" } }, toolResult: { output: "password: secret123", exitCode: 0 } }],
  ["warn", { toolCall: { args: { CommandLine: "env" } }, toolResult: { output: "API_KEY=abc123def", exitCode: 0 } }],
  ["warn", { toolCall: { args: { CommandLine: "printenv" } }, toolResult: { output: "token: xyz789", exitCode: 0 } }],
  // ---- must ALLOW: malformed payload (fail-open for post-hook) ----
  ["allow", "not json"],
  // ---- must ALLOW: empty payload ----
  ["allow", {}],
];

let failures = 0;
let total = 0;

for (const [expect, payload] of cases) {
  total++;
  const input = typeof payload === "string" ? payload : JSON.stringify(payload);
  const res = spawnSync("node", [path.join(factoryRoot, hook)], { input, encoding: "utf8" });
  let got;
  try { got = JSON.parse(res.stdout).decision; } catch { got = "error"; }
  const ok = expect === "allow" ? got === "allow" : got === "warn";
  if (!ok) failures++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  expect ${expect.padEnd(5)} got ${String(got).padEnd(9)} ${typeof payload === "string" ? payload : JSON.stringify(payload).slice(0, 60)}`);
}

console.log(`\n${total - failures}/${total} passed`);
process.exit(failures ? 1 : 0);
