#!/usr/bin/env node
// Generate Kilo-native agents, slash commands and rules from the canonical
// Monovie .agents tree. Skills stay in .agents/skills because Kilo discovers
// the Agent Skills-compatible .agents/skills directory directly.
//
// Usage:
//   node scripts/sync-kilo.mjs          write/update generated Kilo files
//   node scripts/sync-kilo.mjs --check  verify generated files without writing

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceRoot = path.join(root, ".agents");
const kiloRoot = path.join(root, ".kilo");
const checkOnly = process.argv.includes("--check");
const failures = [];
const writes = [];

const COMMAND_AGENTS = {
  "ai-search": "seo-specialist",
  architect: "lead-web-producer",
  audit: "lead-web-producer",
  booking: "backend-integrations",
  build: "lead-web-producer",
  "client-review": "qa-release",
  "create-project": "lead-web-producer",
  deploy: "lead-web-producer",
  "design-brief": "ui-specialist",
  design: "ui-specialist",
  discover: "lead-web-producer",
  ecommerce: "backend-integrations",
  "factory-upgrade": "lead-web-producer",
  handover: "lead-web-producer",
  "new-project": "lead-web-producer",
  performance: "qa-release",
  qa: "qa-release",
  // The source security workflow includes authorized remediation steps; keep
  // it on the QA/release agent. The separate security-auditor remains
  // available for explicitly read-only reviews.
  security: "qa-release",
  seo: "seo-specialist",
};

function markdownFiles(directory) {
  if (!fs.existsSync(directory)) throw new Error(`Missing source directory: ${directory}`);
  return fs.readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name)
    .sort();
}

function normalizeText(content) {
  return content.replace(/\r\n?/g, "\n");
}

function parseFrontmatter(content, file) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error(`Missing or invalid YAML frontmatter: ${file}`);
  return { frontmatter: match[1], body: match[2] };
}

function readYamlScalar(frontmatter, key) {
  const match = frontmatter.match(new RegExp(`^${key}:\\s*(.*)$`, "m"));
  if (!match) return "";
  const value = match[1].trim();
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1);
  }
  return value;
}

function convertAgent(content, file) {
  const { frontmatter, body } = parseFrontmatter(content, file);
  const id = path.basename(file, ".md");
  const description = readYamlScalar(frontmatter, "description") || `Monovie ${id} specialist`;
  const mode = id === "lead-web-producer" ? "primary" : "subagent";
  const lines = [
    "---",
    `description: ${JSON.stringify(description)}`,
    `mode: ${mode}`,
  ];

  const permissions = {
    "lead-web-producer": [
      "permission:",
      "  edit: allow",
      "  write: allow",
      "  bash:",
      '    "*": deny',
      '    "git status": allow',
      '    "git status --short": allow',
      '    "git diff": allow',
      '    "git diff --stat": allow',
      '    "git log": allow',
      '    "git log --oneline": allow',
    ],
    "ui-specialist": [
      "permission:",
      "  edit: allow",
      "  write: allow",
      "  bash:",
      '    "*": deny',
      '    "git status": allow',
      '    "git status --short": allow',
      '    "git diff": allow',
      '    "git diff --stat": allow',
      '    "git log": allow',
      '    "git log --oneline": allow',
    ],
    "backend-integrations": [
      "permission:",
      "  edit: allow",
      "  write: allow",
      "  bash:",
      '    "*": deny',
      '    "git status": allow',
      '    "git status --short": allow',
      '    "git diff": allow',
      '    "git diff --stat": allow',
      '    "git log": allow',
      '    "git log --oneline": allow',
    ],
    "qa-release": [
      "permission:",
      "  edit: allow",
      "  write: allow",
      "  bash:",
      '    "*": deny',
      '    "git status": allow',
      '    "git status --short": allow',
      '    "git diff": allow',
      '    "git diff --stat": allow',
      '    "git log": allow',
      '    "git log --oneline": allow',
      '    "npm test": allow',
      '    "npm run build": allow',
      '    "npm run lint": allow',
      '    "npm run typecheck": allow',
    ],
    "seo-specialist": [
      "permission:",
      "  edit: allow",
      "  write: allow",
      "  bash:",
      '    "*": deny',
      '    "git status": allow',
      '    "git status --short": allow',
      '    "git diff": allow',
      '    "git diff --stat": allow',
      '    "git log": allow',
      '    "git log --oneline": allow',
    ],
  };

  if (id === "security-auditor") {
    lines.push(
      "permission:",
      "  edit: deny",
      "  write: deny",
      "  bash:",
      '    "*": deny',
      '    "git status": allow',
      '    "git status --short": allow',
      '    "git diff": allow',
      '    "git diff --stat": allow',
      '    "git log": allow',
      '    "git log --oneline": allow',
      '    "npm audit": allow',
      '    "pnpm audit": allow',
      '    "yarn audit": allow',
    );
  } else if (permissions[id]) {
    lines.push(...permissions[id]);
  }

  lines.push("---", "", body.trim(), "");
  return lines.join("\n");
}

function convertWorkflow(content, file) {
  const { frontmatter, body: originalBody } = parseFrontmatter(content, file);
  const id = path.basename(file, ".md");
  const agent = COMMAND_AGENTS[id] || "lead-web-producer";
  const description = readYamlScalar(frontmatter, "description") || `Monovie ${id} workflow`;
  const lines = [
    "---",
    `description: ${JSON.stringify(description)}`,
    `agent: ${agent}`,
    "---",
    "",
  ];

  let body = originalBody;
  if (id === "create-project") {
    const gate = /## Gate 5\s*[—-]\s*Antigravity[\s\S]*?(?=\n## Gate 6)/;
    if (!gate.test(body)) {
      throw new Error("create-project workflow no longer has the expected Antigravity Gate 5; review the Kilo conversion before syncing.");
    }
    body = body.replace(gate,
      "## Gate 5 — Kilo Code\n\n" +
      "The Kilo version of this command must create a client workspace with Kilo support. " +
      "Run the bootstrap command with `--agent-target kilo` (the Kilo adapter is copied into " +
      "the new repository, along with the Monovie skills and safety hook). Tell the user to " +
      "open the generated folder in VS Code with Kilo Code and start a fresh session. Do not " +
      "claim Kilo is configured until the generated `.kilo/kilo.jsonc`, agents, commands, " +
      "rules, plugin and `.agents/skills` are present.\n"
    );

    // Add the Kilo target flag to the bootstrap call without altering the
    // canonical Antigravity workflow stored under .agents/workflows.
    body = body.replace(
      /(--root\s+"<root>")`/,
      '$1 --agent-target kilo`'
    );
  }

  return lines.join("\n") + body.trimStart().replace(/^\n+/, "") + "\n";
}

function addExpected(relativePath, content) {
  const destination = path.join(root, relativePath);
  const normalized = normalizeText(content);
  if (checkOnly) {
    if (!fs.existsSync(destination)) {
      failures.push(`missing: ${relativePath}`);
      return;
    }
    const actual = normalizeText(fs.readFileSync(destination, "utf8"));
    if (actual !== normalized) failures.push(`out of date: ${relativePath}`);
    return;
  }

  fs.mkdirSync(path.dirname(destination), { recursive: true });
  if (!fs.existsSync(destination) || normalizeText(fs.readFileSync(destination, "utf8")) !== normalized) {
    fs.writeFileSync(destination, normalized, "utf8");
    writes.push(relativePath);
  }
}

try {
  const agentFiles = markdownFiles(path.join(sourceRoot, "agents"));
  const ruleFiles = markdownFiles(path.join(sourceRoot, "rules"));
  const workflowFiles = markdownFiles(path.join(sourceRoot, "workflows"));
  const skillFiles = [];
  for (const entry of fs.readdirSync(path.join(sourceRoot, "skills"), { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const skill = path.join(sourceRoot, "skills", entry.name, "SKILL.md");
    if (fs.existsSync(skill)) skillFiles.push(skill);
  }

  for (const file of agentFiles) {
    const source = path.join(sourceRoot, "agents", file);
    addExpected(path.join(".kilo", "agents", file), convertAgent(fs.readFileSync(source, "utf8"), file));
  }

  for (const file of ruleFiles) {
    const source = path.join(sourceRoot, "rules", file);
    addExpected(path.join(".kilo", "rules", file), fs.readFileSync(source, "utf8"));
  }

  for (const file of workflowFiles) {
    const source = path.join(sourceRoot, "workflows", file);
    addExpected(path.join(".kilo", "commands", file), convertWorkflow(fs.readFileSync(source, "utf8"), file));
  }

  // Adapter-specific specialist agents are maintained separately because the
  // upstream Antigravity source currently defines four agents, not six.
  for (const file of ["security-auditor.md", "seo-specialist.md"]) {
    const target = path.join(".kilo", "agents", file);
    if (!fs.existsSync(path.join(root, target))) failures.push(`missing adapter specialist: ${target}`);
  }
  if (!fs.existsSync(path.join(root, ".kilo", "rules", "10-kilo-runtime-safety.md"))) {
    failures.push("missing adapter rule: .kilo/rules/10-kilo-runtime-safety.md");
  }

  if (skillFiles.length === 0) failures.push("no Agent Skills found under .agents/skills");
  for (const skillPath of skillFiles) {
    const content = fs.readFileSync(skillPath, "utf8");
    if (!/^---\r?\n[\s\S]*?^name:\s*\S+/m.test(content) || !/^description:\s*\S+/m.test(content)) {
      failures.push(`skill metadata missing name/description: ${path.relative(root, skillPath)}`);
    }
  }

  if (!checkOnly) {
    console.log(`Updated ${writes.length} generated Kilo files.`);
    console.log(`Source inventory: ${agentFiles.length} factory agents, ${ruleFiles.length} rules, ${workflowFiles.length} workflows, ${skillFiles.length} skills.`);
    console.log("Adapter specialists retained: security-auditor, seo-specialist.");
  } else if (failures.length === 0) {
    console.log(`Kilo sync check passed: ${agentFiles.length} factory agents, ${ruleFiles.length} rules, ${workflowFiles.length} workflows, ${skillFiles.length} skills.`);
  }
} catch (error) {
  failures.push(error instanceof Error ? error.message : String(error));
}

if (failures.length) {
  console.error(checkOnly ? "Kilo sync check failed:" : "Kilo sync could not complete:");
  for (const failure of failures) console.error(`  - ${failure}`);
  if (checkOnly) console.error("Run `node scripts/sync-kilo.mjs` after reviewing the source changes.");
  process.exit(1);
}
