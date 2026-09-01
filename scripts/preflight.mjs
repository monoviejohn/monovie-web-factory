import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const factoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(factoryRoot);

const required = [
  ".agents/rules",
  ".agents/skills",
  ".agents/workflows",
  "docs",
  "templates/project",
  "factory.config.json",
  ".env.example"
];

let failed = false;

for (const item of required) {
  if (!fs.existsSync(path.resolve(item))) {
    console.error(`MISSING: ${item}`);
    failed = true;
  } else {
    console.log(`OK: ${item}`);
  }
}

for (const command of ["git --version", "node --version"]) {
  try {
    console.log(`\n${command}`);
    console.log(execSync(command, { encoding: "utf8" }).trim());
  } catch {
    console.error(`FAILED: ${command}`);
    failed = true;
  }
}

const skills = fs.readdirSync(".agents/skills", { withFileTypes: true })
  .filter(x => x.isDirectory());

for (const skill of skills) {
  const file = path.join(".agents", "skills", skill.name, "SKILL.md");
  if (!fs.existsSync(file)) {
    console.error(`SKILL MISSING: ${file}`);
    failed = true;
  }
}

const workflows = fs.readdirSync(".agents/workflows")
  .filter(x => x.endsWith(".md"));

console.log(`\nSkills found: ${skills.length}`);
console.log(`Workflows found: ${workflows.length}`);

if (failed) {
  process.exit(1);
}

console.log("\nMONOVIE WEB FACTORY PREFLIGHT: PASS");
