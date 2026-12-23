#!/usr/bin/env node
// Structural and configuration checks for the Kilo adapter.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const checks = [];
let failed = false;

function pass(label) {
  checks.push([true, label]);
}
function fail(label) {
  checks.push([false, label]);
  failed = true;
}
function exists(relative) {
  return fs.existsSync(path.join(root, relative));
}
function listMarkdown(relative) {
  const base = path.join(root, relative);
  if (!fs.existsSync(base)) return [];
  return fs.readdirSync(base, { withFileTypes: true })
    .filter((item) => item.isFile() && item.name.endsWith(".md"))
    .map((item) => item.name)
    .sort();
}

function normalizeText(content) {
  return content.replace(/\r\n?/g, "\n");
}

const configPath = path.join(root, ".kilo", "kilo.jsonc");
try {
  const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
  if (config.model !== "kilo-auto/free" || config.small_model !== "kilo-auto/free" || config.subagent_model !== "kilo-auto/free") {
    fail("main, small and subagent models are all pinned to Auto Free");
  } else pass("main, small and subagent models are all pinned to Auto Free");

  if (!config.instructions?.includes(".kilo/rules/*.md")) fail("all Kilo rules are loaded through .kilo/rules/*.md");
  else pass("all Kilo rules are loaded through .kilo/rules/*.md");

  const playwright = config.mcp?.playwright;
  if (playwright?.type === "local" && playwright.enabled === true && playwright.command?.includes("@playwright/mcp@latest")) {
    pass("Playwright MCP is configured as an enabled local server");
  } else fail("Playwright MCP is configured as an enabled local server");
} catch (error) {
  fail(`valid .kilo/kilo.jsonc (${error.message})`);
}

if (exists("AGENTS.md")) pass("root AGENTS.md exists"); else fail("root AGENTS.md exists");
if (exists(".kilo/plugin/monovie-safety-gate.js")) pass("Kilo safety plugin exists"); else fail("Kilo safety plugin exists");
try {
  const pluginPackage = JSON.parse(fs.readFileSync(path.join(root, ".kilo", "package.json"), "utf8"));
  if (pluginPackage.type === "module") pass("Kilo plugin directory is configured for ES modules");
  else fail("Kilo plugin directory is configured for ES modules");
} catch {
  fail("valid .kilo/package.json with type=module");
}
if (exists(".kilo/rules/10-kilo-runtime-safety.md")) pass("Kilo runtime/privacy rule exists"); else fail("Kilo runtime/privacy rule exists");
const securityAgentPath = path.join(root, ".kilo", "agents", "security-auditor.md");
const seoAgentPath = path.join(root, ".kilo", "agents", "seo-specialist.md");
if (exists(".kilo/agents/security-auditor.md") && exists(".kilo/agents/seo-specialist.md")) {
  const securityText = fs.readFileSync(securityAgentPath, "utf8");
  const seoText = fs.readFileSync(seoAgentPath, "utf8");
  if (securityText.includes("edit: deny") && securityText.includes("write: deny") && seoText.includes("AI-search readiness")) {
    pass("read-only security auditor and SEO/AI-search specialist are configured");
  } else fail("adapter-only specialists preserve read-only security and AI-search responsibilities");
} else fail("adapter-only security and SEO agents exist");

const sourceAgents = listMarkdown(".agents/agents");
const kiloAgents = listMarkdown(".kilo/agents");
for (const file of sourceAgents) {
  const dest = path.join(root, ".kilo", "agents", file);
  const text = fs.existsSync(dest) ? fs.readFileSync(dest, "utf8") : "";
  if (/^description:\s*.+$/m.test(text) && /^mode:\s*(?:primary|subagent|all)\s*$/m.test(text)) {
    pass(`Kilo agent definition exists: ${file}`);
  } else fail(`Kilo agent definition exists: ${file}`);
}
if (kiloAgents.length >= sourceAgents.length + 2) pass(`agent inventory includes ${sourceAgents.length} source agents and two adapter specialists`);
else fail("agent inventory includes all source agents and two adapter specialists");

const sourceRules = listMarkdown(".agents/rules");
const kiloRules = listMarkdown(".kilo/rules");
let rulesMatch = true;
for (const file of sourceRules) {
  const sourcePath = path.join(root, ".agents", "rules", file);
  const targetPath = path.join(root, ".kilo", "rules", file);
  if (!fs.existsSync(targetPath)) {
    rulesMatch = false;
    continue;
  }
  const source = normalizeText(fs.readFileSync(sourcePath, "utf8"));
  const target = normalizeText(fs.readFileSync(targetPath, "utf8"));
  if (source !== target) rulesMatch = false;
}
if (rulesMatch && kiloRules.length >= sourceRules.length + 1) pass(`${sourceRules.length} source rules mirrored and Kilo runtime rule present`);
else fail("all canonical rules mirrored into Kilo rules");

const sourceCommands = listMarkdown(".agents/workflows");
let commandErrors = [];
const validAgents = new Set(kiloAgents.map((file) => path.basename(file, ".md")));
for (const file of sourceCommands) {
  const targetPath = path.join(root, ".kilo", "commands", file);
  if (!fs.existsSync(targetPath)) {
    commandErrors.push(`missing ${file}`);
    continue;
  }
  const text = fs.readFileSync(targetPath, "utf8");
  const agent = text.match(/^agent:\s*([\w-]+)\s*$/m)?.[1];
  if (!agent || !validAgents.has(agent)) commandErrors.push(`${file} has no valid agent assignment`);
  if (file === "security.md" && agent !== "qa-release") commandErrors.push("security.md must use qa-release because the workflow allows authorized remediation");
}
const kiloCommandFiles = listMarkdown(".kilo/commands");
if (commandErrors.length === 0 && kiloCommandFiles.length >= sourceCommands.length) {
  pass(`${sourceCommands.length} workflows converted to Kilo slash commands with valid agent assignments`);
} else fail(`workflow conversion: ${commandErrors.join("; ") || "some commands missing"}`);

const createProjectCommand = exists(".kilo/commands/create-project.md")
  ? fs.readFileSync(path.join(root, ".kilo", "commands", "create-project.md"), "utf8")
  : "";
if (createProjectCommand.includes("--agent-target kilo") && createProjectCommand.includes("Kilo Code")) {
  pass("Kilo create-project command targets Kilo-enabled client workspaces");
} else fail("Kilo create-project command targets Kilo-enabled client workspaces");

const skillDirs = fs.existsSync(path.join(root, ".agents", "skills"))
  ? fs.readdirSync(path.join(root, ".agents", "skills"), { withFileTypes: true }).filter((e) => e.isDirectory())
  : [];
let skillsValid = skillDirs.length > 0;
let skillCount = 0;
for (const dir of skillDirs) {
  const skillPath = path.join(root, ".agents", "skills", dir.name, "SKILL.md");
  if (!fs.existsSync(skillPath)) continue;
  skillCount++;
  const content = fs.readFileSync(skillPath, "utf8");
  const frontmatter = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!frontmatter || !/^name:\s*\S+/m.test(frontmatter[1]) || !/^description:\s*\S+/m.test(frontmatter[1])) {
    skillsValid = false;
    commandErrors.push(`invalid skill metadata: ${dir.name}`);
  }
}
if (skillsValid && skillCount > 0) pass(`Kilo-discoverable Agent Skills exist under .agents/skills (${skillCount} SKILL.md files)`);
else fail(`Agent Skills metadata/inventory valid (found ${skillCount}; details: ${commandErrors.filter((v) => v.startsWith("invalid skill")).join(", ") || "no skill definitions found"})`);

const syncCheck = spawnSync(process.execPath, [path.join(root, "scripts", "sync-kilo.mjs"), "--check"], {
  cwd: root,
  encoding: "utf8",
  timeout: 10000,
  windowsHide: true,
});
if (syncCheck.status === 0) pass("generated Kilo agents, commands and source rules are synchronized");
else fail(`Kilo sync check passes (${(syncCheck.stdout + syncCheck.stderr).trim()})`);

for (const [ok, label] of checks) console.log(`${ok ? "PASS" : "FAIL"}  ${label}`);
console.log(`\nKilo preflight: ${failed ? "FAIL" : "PASS"}`);
process.exit(failed ? 1 : 0);
