#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

// Anchor every path to this script's own location, not the caller's cwd.
// Previously `path.resolve("templates", type)` and the default `--root`
// silently broke as soon as this was invoked from anywhere other than the
// factory root (e.g. `node ../scripts/create-project.mjs`, or an agent
// running commands from a different working directory).
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const factoryRoot = path.resolve(scriptDir, "..");

const args = process.argv.slice(2);
const get = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : undefined;
};

const client = get("--client");
const name = get("--name");
const type = get("--type") || "business-website";
const root = path.resolve(factoryRoot, get("--root") || "../client-projects");
const skipInstall = args.includes("--skip-install");

const validTypes = new Set([
  "landing-page",
  "business-website",
  "portfolio",
  "ecommerce",
  "booking-system",
  "web-app"
]);

if (!name || !client || !validTypes.has(type)) {
  console.error(
    "Usage: node scripts/create-project.mjs --name <slug> --client <name> --type <landing-page|business-website|portfolio|ecommerce|booking-system|web-app> [--root <dir>] [--skip-install]"
  );
  process.exit(1);
}

if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) {
  console.error("Project name must use lowercase letters, numbers and hyphens.");
  process.exit(1);
}

const destination = path.join(root, name);
if (fs.existsSync(destination)) {
  console.error(`Destination already exists: ${destination}`);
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

const template = path.join(factoryRoot, "templates", type);
copyDir(template, destination);

// Every generated project ships with its own CI (previously the GitHub
// Actions workflows only existed at the factory root, which has no
// package.json to build — and copyDir() never pulled them into new
// projects at all, so client repos had zero CI).
const ciSource = path.join(factoryRoot, "templates", "_ci-shared", "workflows");
const ciDestination = path.join(destination, ".github", "workflows");
copyDir(ciSource, ciDestination);

const projectDoc = path.join(destination, "docs", "PROJECT.md");
let text = fs.readFileSync(projectDoc, "utf8");
// Function replacers, not replacement strings: a client name containing
// `$&`, `$1`, `$$` etc. would otherwise be interpreted as a replacement
// pattern and corrupt docs/PROJECT.md.
text = text.replace(/^Business:\s*$/m, () => `Business: ${client}`);
text = text.replace(/^Website type:.*$/m, () => `Website type: ${type}`);
fs.writeFileSync(projectDoc, text);

// Ship the AI-search checker with every project so /ai-search and /deploy can run it.
const checkerSource = path.join(factoryRoot, ".agents", "skills", "ai-search", "scripts", "check-ai-search.mjs");
if (fs.existsSync(checkerSource)) {
  fs.mkdirSync(path.join(destination, "scripts"), { recursive: true });
  fs.copyFileSync(checkerSource, path.join(destination, "scripts", "check-ai-search.mjs"));
}

// Copy the shared project docs (ARCHITECTURE, CONTENT, DEPLOYMENT, DESIGN,
// HANDOVER, QA, ...) into docs/ so the rules that read them have something
// to read. Never overwrite a file that already exists (PROJECT.md in
// particular is the filled-in, type-specific brief copied above).
const projectDocsSource = path.join(factoryRoot, "templates", "project");
const docsDestination = path.join(destination, "docs");
fs.mkdirSync(docsDestination, { recursive: true });
for (const entry of fs.readdirSync(projectDocsSource, { withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
  const target = path.join(docsDestination, entry.name);
  if (entry.name === "PROJECT.md" || fs.existsSync(target)) continue;
  fs.copyFileSync(path.join(projectDocsSource, entry.name), target);
}

try {
  execFileSync("git", ["init", "-b", "main"], { cwd: destination, stdio: "inherit" });
} catch {
  console.error(`\nProject files were created at ${destination}, but "git init" failed.`);
  console.error(`Check that Git is installed, then run "git init -b main" in that folder yourself.`);
  process.exit(1);
}

// Best-effort dependency install so a package-lock.json exists before the
// first commit. `npm ci` (used by every CI workflow and by most Node
// tooling) refuses to run without a lockfile, and the previous version of
// this script committed a project with no lockfile at all. This step
// requires network access; if it fails (offline, restricted sandbox, etc.)
// we warn and continue rather than aborting project creation.
if (!skipInstall) {
  try {
    execFileSync("npm", ["install"], { cwd: destination, stdio: "inherit" });
  } catch {
    console.warn(
      "\nWarning: `npm install` failed (offline or restricted environment?). " +
      "No package-lock.json was generated — run `npm install` manually before " +
      "relying on `npm ci` in CI or deployment."
    );
  }
}

execFileSync("git", ["add", "."], { cwd: destination, stdio: "inherit" });

let committed = true;
try {
  execFileSync("git", ["commit", "-m", "chore: initialize Monovie project"], {
    cwd: destination,
    stdio: "inherit"
  });
} catch {
  // Most common cause: git user.name/user.email isn't set on this machine.
  // The project files and `git add .` staging are already in place either
  // way, so this is a warning, not a fatal error.
  committed = false;
  console.warn(
    `\nWarning: the initial commit failed, most likely because Git has no ` +
    `user.name/user.email configured. Files are staged and ready — set your ` +
    `identity (git config --global user.name "..." / user.email "...") and ` +
    `run "git commit -m 'chore: initialize Monovie project'" in ${destination}.`
  );
}

console.log(`\nCreated project: ${destination}`);
if (committed) console.log(`Initial commit created.`);
console.log(`Next: open the folder in Antigravity and run /discover`);
console.warn(
  `\nWarning: /discover and the other Monovie workflows only work if the Monovie ` +
  `plugin is installed. Run \`agy plugin install ${path.join(factoryRoot, ".agents", "plugins", "monovie-web-factory")}\` ` +
  `(see docs/V1.2-INSTALLATION.md, section 3). Without it, /discover will not be found.`
);
console.log(`Optional GitHub push: node scripts/setup-github.mjs --dir "${destination}" --repo "${name}"`);
