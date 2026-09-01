import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { checkDrift } from "./sync-plugin.mjs";

const factoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(factoryRoot);

const checks = [
  "factory.config.json",
  ".agents/rules",
  ".agents/skills",
  ".agents/workflows",
  ".agents/agents",
  ".agents/plugins/monovie-web-factory/plugin.json",
  ".agents/plugins/monovie-web-factory/hooks.json",
  "templates",
  ".github/workflows"
];

let failed = false;

for (const item of checks) {
  if (fs.existsSync(path.resolve(item))) console.log(`PASS  ${item}`);
  else { console.error(`FAIL  ${item}`); failed = true; }
}

for (const command of [["git", "--version"], ["node", "--version"]]) {
  try {
    const out = execFileSync(command[0], [command[1]], { encoding: "utf8" }).trim();
    console.log(`PASS  ${command.join(" ")} → ${out}`);
  } catch {
    console.error(`FAIL  ${command.join(" ")}`);
    failed = true;
  }
}

const plugin = JSON.parse(fs.readFileSync(".agents/plugins/monovie-web-factory/plugin.json", "utf8"));
if (plugin.name === "monovie-web-factory") console.log("PASS  plugin manifest");
else { console.error("FAIL  plugin manifest"); failed = true; }

const { drifted, report } = checkDrift();
if (drifted) {
  console.error("FAIL  .agents/plugins/monovie-web-factory in sync with .agents/{rules,skills,workflows}");
  console.error(report.join("\n"));
  console.error("      Run `node scripts/sync-plugin.mjs` to fix.");
  failed = true;
} else {
  console.log("PASS  .agents/plugins/monovie-web-factory in sync with .agents/{rules,skills,workflows}");
}

console.log(`\nFactory preflight: ${failed ? "FAIL" : "PASS"}`);
process.exit(failed ? 1 : 0);
