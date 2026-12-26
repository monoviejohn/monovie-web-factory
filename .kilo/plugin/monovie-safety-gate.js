// Monovie Web Factory safety adapter for Kilo Code.
//
// This plugin delegates shell-command classification to the canonical,
// regression-tested Antigravity hook rather than maintaining a second,
// weaker copy of its destructive-command rules. Kilo's tool.execute.before
// hook can block a tool call by throwing an Error.
//
// This remains a heuristic guardrail, not an OS sandbox. Keep production
// credentials out of the agent environment and review all high-risk actions.

import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const pluginDirectory = path.dirname(fileURLToPath(import.meta.url));
const factoryRoot = path.resolve(pluginDirectory, "..", "..");
const canonicalSafetyHook = path.join(factoryRoot, ".agents", "hooks", "safety-gate.mjs");

const SAFE_ENV_SUFFIXES = [".example", ".sample", ".template", ".dist"];
const FILE_TOOLS = new Set(["read", "edit", "write"]);

function isSecretEnvPath(value) {
  if (typeof value !== "string") return false;
  const normalized = value.replace(/\\/g, "/").split(/[?#]/, 1)[0];
  const leaf = normalized.split("/").filter(Boolean).pop()?.toLowerCase() ?? "";

  if (leaf === ".env") return true;
  if (!leaf.startsWith(".env.")) return false;
  return !SAFE_ENV_SUFFIXES.some((suffix) => leaf.endsWith(suffix));
}

function collectPathArguments(args, found = []) {
  if (!args || typeof args !== "object") return found;

  if (Array.isArray(args)) {
    for (const item of args) collectPathArguments(item, found);
    return found;
  }

  for (const [key, value] of Object.entries(args)) {
    if (typeof value === "string" && /(?:file|path)/i.test(key)) {
      found.push(value);
    } else if (value && typeof value === "object") {
      collectPathArguments(value, found);
    }
  }
  return found;
}

function containsSecretEnvReference(command) {
  // Catch common direct shell references such as `cat .env.local`,
  // `Get-Content .env.production`, and `--file=./.env`.
  const pattern = /(?:^|[\s"'=\\/])\.env(?:\.[A-Za-z0-9_-]+)?(?=$|[\s"'\\/;|<>])/gim;
  for (const match of command.matchAll(pattern)) {
    const token = match[0].trim().replace(/^["'=\\/]+/, "");
    if (isSecretEnvPath(token)) return true;
  }
  return false;
}

function runCanonicalSafetyGate(command) {
  if (!command.trim()) return;
  const payload = JSON.stringify({ toolCall: { args: { CommandLine: command } } });
  const result = spawnSync("node", [canonicalSafetyHook], {
    input: payload,
    encoding: "utf8",
    timeout: 2500,
    windowsHide: true,
  });

  if (result.error || result.status !== 0) {
    throw new Error(
      `Monovie safety gate could not verify this command (${result.error?.message ?? `exit ${result.status}`}). The command was blocked; check Node.js and the canonical .agents/hooks/safety-gate.mjs file.`
    );
  }

  if (!result.stdout?.trim()) {
    throw new Error(
      `Monovie safety gate got no output from the hook (runtime: ${process.execPath}). The command was blocked.`
    );
  }

  let decision;
  try {
    decision = JSON.parse(result.stdout || "{}");
  } catch {
    throw new Error("Monovie safety gate returned an invalid decision. The command was blocked.");
  }

  if (decision.decision !== "allow") {
    throw new Error(
      `Monovie safety gate blocked this potentially destructive or production-impacting command. ${decision.reason ?? "Review the exact target and consequences, then obtain explicit human approval."}`
    );
  }
}

const MonovieSafetyGate = async () => ({
  "tool.execute.before": async (input, output) => {
    const args = output?.args ?? {};

    if (FILE_TOOLS.has(input?.tool)) {
      const secretPath = collectPathArguments(args).find(isSecretEnvPath);
      if (secretPath) {
        throw new Error(
          "Monovie safety gate blocked access to a secret-bearing .env file. Use a safe template such as .env.example; never place real credentials in agent context."
        );
      }
    }

    if (input?.tool === "bash") {
      const command = String(args.command ?? args.CommandLine ?? "");
      if (containsSecretEnvReference(command)) {
        throw new Error(
          "Monovie safety gate blocked a direct shell reference to a secret-bearing .env file. Use .env.example or a documented variable name without reading the real file."
        );
      }
      runCanonicalSafetyGate(command);
    }
  },
});

export default { id: "monovie-safety-gate", server: MonovieSafetyGate };
