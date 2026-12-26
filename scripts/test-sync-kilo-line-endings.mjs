#!/usr/bin/env node
// Regression tests for Kilo sync/preflight line-ending normalization.
// Usage: node scripts/test-sync-kilo-line-endings.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sync = path.join(root, "scripts", "sync-kilo.mjs");
const preflight = path.join(root, "scripts", "kilo-preflight.mjs");

function run(args) {
  const res = spawnSync(process.execPath, args, {
    cwd: root,
    encoding: "utf8",
    timeout: 15000,
  });
  return { status: res.status ?? 1, stdout: res.stdout ?? "", stderr: res.stderr ?? "" };
}

function normalizeText(content) {
  return content.replace(/\r\n?/g, "\n");
}

let passed = 0;
let failed = 0;

function expect(label, fn) {
  try {
    fn();
    passed++;
    console.log(`PASS  ${label}`);
  } catch (error) {
    failed++;
    console.log(`FAIL  ${label}: ${error.message}`);
  }
}

// ---- Unit tests: normalization function ----
expect("CRLF and LF compare equal after normalization", () => {
  assert.equal(normalizeText("line1\r\nline2\r\n"), normalizeText("line1\nline2\n"));
});

expect("mixed CRLF/LF content compares equal", () => {
  assert.equal(normalizeText("line1\r\nline2\nline3\r\n"), normalizeText("line1\nline2\nline3\n"));
});

expect("CR-only content normalizes to LF", () => {
  assert.equal(normalizeText("line1\rline2"), normalizeText("line1\nline2"));
});

expect("CRLF content is preserved as LF", () => {
  assert.equal(normalizeText("a\r\nb"), normalizeText("a\nb"));
});

// ---- Genuine text differences are still detected ----
expect("genuine text difference detected", () => {
  assert.notEqual(normalizeText("hello world"), normalizeText("goodbye world"));
});

// ---- Missing files still fail ----
expect("sync --check fails on missing generated file", () => {
  const target = path.join(root, ".kilo", "agents", "ui-specialist.md");
  const backup = path.join(
    root,
    ".kilo",
    "agents",
    `ui-specialist.md.bak-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
  let moved = false;
  try {
    fs.renameSync(target, backup);
    moved = true;
    const result = run([sync, "--check"]);
    assert.notEqual(result.status, 0, "sync --check should fail when .kilo/agents/ui-specialist.md is missing");
    assert.ok(result.stderr.includes("missing"), "stderr should mention the missing file");
  } finally {
    if (moved && fs.existsSync(backup)) {
      fs.renameSync(backup, target);
    }
  }
});

// ---- Sync checker does not rewrite solely due to line endings ----
expect("sync --check passes when only line endings differ", () => {
  const target = path.join(root, ".kilo", "rules", "01-core-engineering.md");
  const original = fs.readFileSync(target, "utf8");
  const crlfVersion = original.replace(/\r?\n/g, "\r\n");
  try {
    fs.writeFileSync(target, crlfVersion, "utf8");
    const result = run([sync, "--check"]);
    assert.equal(result.status, 0, `sync --check should pass with CRLF-only differences: ${result.stderr}`);
  } finally {
    fs.writeFileSync(target, original, "utf8");
  }
});

// ---- Genuine difference still detected ----
expect("sync --check fails on genuine content difference", () => {
  const target = path.join(root, ".kilo", "rules", "01-core-engineering.md");
  const original = fs.readFileSync(target, "utf8");
  try {
    fs.writeFileSync(target, original + "\n\nextra line\n", "utf8");
    const result = run([sync, "--check"]);
    assert.notEqual(result.status, 0, "sync --check should fail on genuine content difference");
  } finally {
    fs.writeFileSync(target, original, "utf8");
  }
});

// ---- kilo-preflight canonical rules comparison ----
expect("kilo-preflight passes with CRLF-only rule differences", () => {
  const target = path.join(root, ".kilo", "rules", "01-core-engineering.md");
  const original = fs.readFileSync(target, "utf8");
  const crlfVersion = original.replace(/\r?\n/g, "\r\n");
  try {
    fs.writeFileSync(target, crlfVersion, "utf8");
    const result = run([preflight]);
    assert.equal(result.status, 0, `kilo-preflight should pass with CRLF-only rule differences: ${result.stderr}`);
  } finally {
    fs.writeFileSync(target, original, "utf8");
  }
});

console.log(`\n${passed}/${passed + failed} passed`);
process.exit(failed ? 1 : 0);
