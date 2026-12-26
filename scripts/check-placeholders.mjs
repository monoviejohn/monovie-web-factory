#!/usr/bin/env node
/**
 * Monovie placeholder-content scan.
 *
 * Exits non-zero when unconfirmed placeholder text is present in source or
 * documentation. Detects:
 *   - bracketed placeholder markers, e.g. [PLACEHOLDER: ...] or [PLACEHOLDER]
 *   - [Client]
 *   - lorem ipsum
 *
 * Usage:
 *   node scripts/check-placeholders.mjs [--root <directory>]
 *
 * Exit codes:
 *   0 = no findings
 *   1 = findings found
 *   2 = invalid arguments or unreadable root
 *
 * Read-only. Skips dependency, build-output and tool-metadata directories so
 * that documentation examples in the factory tooling do not false-positive.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SELF = path.resolve(fileURLToPath(import.meta.url));

const EXTENSIONS = new Set([".md", ".tsx", ".ts", ".js", ".jsx", ".html"]);

const SKIP_DIRECTORIES = new Set([
  "node_modules",
  ".git",
  ".next",
  ".nuxt",
  ".output",
  "out",
  "build",
  "dist",
  "coverage",
  ".turbo",
  ".vercel",
  ".cache",
  ".agents",
  ".kilo",
  ".github",
  ".vscode",
  ".idea"
]);

const RULES = [
  { name: "[PLACEHOLDER]", pattern: /\[PLACEHOLDER\b/i },
  { name: "[Client]", pattern: /\[Client\]/i },
  { name: "lorem ipsum", pattern: /lorem ipsum/i }
];

const MAX_REPORTED = 200;

const USAGE = `Check a Monovie project for placeholder content.

Usage:
  node scripts/check-placeholders.mjs [--root <directory>]

Options:
  --root <directory>  Project directory to scan (default: current directory)
  --help, -h          Show this help

Scans .md, .tsx, .ts, .js, .jsx and .html files for bracketed placeholder
markers, [Client] and lorem ipsum. Exits 1 when any finding is found, 0 when
the scan is clean, and 2 on invalid usage.
`;

function parseArguments(argv) {
  let root = process.cwd();

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];

    if (argument === "--root") {
      const value = argv[index + 1];
      if (!value) throw new Error("--root requires a directory path.");
      root = value;
      index += 1;
      continue;
    }

    if (argument.startsWith("--root=")) {
      root = argument.slice("--root=".length);
      if (!root) throw new Error("--root requires a directory path.");
      continue;
    }

    throw new Error(`Unknown argument: ${argument}`);
  }

  return path.resolve(root);
}

function collectFiles(root, accumulator = []) {
  let entries;
  try {
    entries = fs.readdirSync(root, { withFileTypes: true });
  } catch (error) {
    throw new Error(`Cannot read directory ${root}: ${error.message}`);
  }

  for (const entry of entries) {
    const fullPath = path.join(root, entry.name);

    if (entry.isDirectory()) {
      if (SKIP_DIRECTORIES.has(entry.name)) continue;
      collectFiles(fullPath, accumulator);
      continue;
    }

    if (!entry.isFile()) continue;
    if (fullPath === SELF) continue;
    if (EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      accumulator.push(fullPath);
    }
  }

  return accumulator;
}

function main() {
  const argv = process.argv.slice(2);

  if (argv.includes("--help") || argv.includes("-h")) {
    process.stdout.write(USAGE);
    return;
  }

  let root;
  try {
    root = parseArguments(argv);
  } catch (error) {
    console.error(error.message);
    console.error(USAGE);
    process.exitCode = 2;
    return;
  }

  let stats;
  try {
    stats = fs.statSync(root);
  } catch {
    console.error(`Root directory not found: ${root}`);
    process.exitCode = 2;
    return;
  }

  if (!stats.isDirectory()) {
    console.error(`Root is not a directory: ${root}`);
    process.exitCode = 2;
    return;
  }

  let files;
  try {
    files = collectFiles(root);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
    return;
  }

  if (files.length === 0) {
    console.log(`No scannable files found under ${root}. Nothing to check.`);
    return;
  }

  const findings = [];
  const readErrors = [];

  for (const file of files) {
    let contents;
    try {
      contents = fs.readFileSync(file, "utf8");
    } catch (error) {
      readErrors.push(`${file}: ${error.message}`);
      continue;
    }

    const lines = contents.split(/\r?\n/);
    lines.forEach((line, index) => {
      for (const rule of RULES) {
        if (rule.pattern.test(line)) {
          findings.push({
            file,
            line: index + 1,
            rule: rule.name,
            text: line.trim().replace(/\s+/g, " ").slice(0, 240)
          });
        }
      }
    });
  }

  if (findings.length === 0) {
    console.log(`No placeholder content found in ${files.length} file(s) under ${root}.`);
    return;
  }

  const filesWithFindings = new Set(findings.map((finding) => finding.file));
  console.log(`Placeholder content scan: ${root}`);
  console.log(`Found ${findings.length} occurrence(s) in ${filesWithFindings.size} file(s):\n`);

  for (const finding of findings.slice(0, MAX_REPORTED)) {
    const relative = path.relative(root, finding.file) || finding.file;
    console.log(`  ${relative}:${finding.line}  ${finding.rule}  ${finding.text}`);
  }

  if (findings.length > MAX_REPORTED) {
    console.log(`\n... and ${findings.length - MAX_REPORTED} more finding(s).`);
  }

  console.log(
    "\nReplace each placeholder with client-confirmed content, or record it " +
      'under "Missing Content" in docs/CONTENT.md for client confirmation.'
  );
  process.exitCode = 1;
}

main();