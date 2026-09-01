#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import path from "node:path";

const args = process.argv.slice(2);
const get = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : undefined;
};

const dir = path.resolve(get("--dir") || ".");
const repo = get("--repo");
const visibility = get("--visibility") || "private";

if (!repo) {
  console.error("Usage: node scripts/setup-github.mjs --dir <project-dir> --repo <repo-name> [--visibility private|public]");
  process.exit(1);
}

function run(command, args) {
  try {
    execFileSync(command, args, { cwd: dir, stdio: "inherit" });
  } catch (e) {
    console.error(`Command failed: ${command} ${args.join(" ")}`);
    process.exit(1);
  }
}

try {
  execFileSync("gh", ["auth", "status"], { cwd: dir, stdio: "inherit" });
} catch {
  console.error("GitHub CLI is not authenticated. Run: gh auth login");
  process.exit(1);
}

run("gh", ["repo", "create", repo, `--${visibility}`, "--source=.", "--push"]);
console.log(`GitHub repository created and pushed: ${repo}`);
