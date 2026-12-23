#!/usr/bin/env node
// Syncs .agents/{rules,skills,workflows} into
// .agents/plugins/monovie-web-factory/{rules,skills,workflows}/, which are
// otherwise byte-for-byte duplicates with no sync mechanism (audit item #9)
// — every edit to the source directories had to be made twice by hand.
//
// Usage:
//   node scripts/sync-plugin.mjs            sync (overwrites the plugin copy)
//   node scripts/sync-plugin.mjs --check     report drift, exit 1 if any (no writes)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Anchor every path to this script's own location, not the caller's cwd —
// same pattern as scripts/create-project.mjs and scripts/factory-preflight.mjs.
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const factoryRoot = path.resolve(scriptDir, "..");

const SECTIONS = ["rules", "skills", "workflows", "hooks"];
const pluginRoot = path.join(factoryRoot, ".agents", "plugins", "monovie-web-factory");

function listFilesRelative(dir) {
  const results = [];
  function walk(current, base) {
    if (!fs.existsSync(current)) return;
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const abs = path.join(current, entry.name);
      const rel = path.join(base, entry.name);
      if (entry.isDirectory()) walk(abs, rel);
      else results.push(rel);
    }
  }
  walk(dir, "");
  return results.sort();
}

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

/**
 * Compares .agents/<section> against .agents/plugins/monovie-web-factory/<section>
 * for each section without writing anything. Used both by this script's
 * `--check` mode and by factory-preflight.mjs.
 */
export function checkDrift() {
  let drifted = false;
  const report = [];

  for (const section of SECTIONS) {
    const src = path.join(factoryRoot, ".agents", section);
    const dst = path.join(pluginRoot, section);
    const srcFiles = listFilesRelative(src);
    const dstFiles = listFilesRelative(dst);
    const dstSet = new Set(dstFiles);
    const srcSet = new Set(srcFiles);

    for (const rel of srcFiles) {
      const relPath = path.join(section, rel);
      if (!dstSet.has(rel)) {
        drifted = true;
        report.push(`  missing in plugin copy: .agents/${relPath}`);
        continue;
      }
      const a = fs.readFileSync(path.join(src, rel));
      const b = fs.readFileSync(path.join(dst, rel));
      if (!a.equals(b)) {
        drifted = true;
        report.push(`  out of date in plugin copy: .agents/${relPath}`);
      }
    }

    for (const rel of dstFiles) {
      if (!srcSet.has(rel)) {
        drifted = true;
        report.push(`  stale in plugin copy: .agents/plugins/monovie-web-factory/${path.join(section, rel)}`);
      }
    }
  }

  return { drifted, report };
}

/** Overwrites the plugin copy of each section with the source directory. */
export function syncPlugin() {
  const summary = [];
  for (const section of SECTIONS) {
    const src = path.join(factoryRoot, ".agents", section);
    const dst = path.join(pluginRoot, section);
    if (fs.existsSync(dst)) fs.rmSync(dst, { recursive: true, force: true });
    copyDir(src, dst);
    summary.push(
      `  .agents/${section} → .agents/plugins/monovie-web-factory/${section} (${listFilesRelative(src).length} files)`
    );
  }
  return summary;
}

// Only run as a CLI when executed directly — not when imported (e.g. by
// factory-preflight.mjs, which imports checkDrift for its own check-mode).
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  if (process.argv.includes("--check")) {
    const { drifted, report } = checkDrift();
    if (drifted) {
      console.error("Plugin copy is out of sync with .agents/{rules,skills,workflows}:\n");
      console.error(report.join("\n"));
      console.error("\nRun `node scripts/sync-plugin.mjs` to fix.");
      process.exit(1);
    }
    console.log("Plugin copy is in sync.");
  } else {
    console.log("Syncing .agents/{rules,skills,workflows} → .agents/plugins/monovie-web-factory/ ...\n");
    console.log(syncPlugin().join("\n"));
    console.log("\nDone.");
  }
}
