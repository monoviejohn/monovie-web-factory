#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Anchored to the script's own location rather than process.cwd(), so this
// works the same whether it's run from the factory root or invoked with a
// relative path from elsewhere.
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const factoryRoot = path.resolve(scriptDir, "..");
const source = path.join(factoryRoot, "templates", "project");
const destination = process.argv[2];

if (!destination) {
  console.error("Usage: node scripts/project-init.mjs <destination>");
  process.exit(1);
}

fs.mkdirSync(destination, { recursive: true });

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

copyDir(source, destination);
console.log(`Project documentation initialized at ${destination}`);
