// Monovie post-command check hook (PostToolUse, run_command matcher).
//
// This is a heuristic guardrail that runs AFTER a shell command completes.
// It inspects the command output for signs of failure or risky results and
// reports them as warnings. It does NOT block or modify the command result;
// it only emits diagnostic information.
//
// IMPORTANT: this is HEURISTIC, not a security boundary. It pattern-matches
// command output and cannot detect every failure mode.
import fs from "node:fs";

let input = "";
process.stdin.on("data", (chunk) => (input += chunk));
process.stdin.on("end", () => {
  try {
    const payload = JSON.parse(input);
    const command = payload?.toolCall?.args?.CommandLine || "";
    const output = payload?.toolResult?.output || payload?.output || "";
    const exitCode = payload?.toolResult?.exitCode ?? payload?.exitCode;
    const error = payload?.error || "";

    const warnings = [];

    // Direct error field (preserved from original implementation).
    if (error) {
      warnings.push(`Command failed: ${error}`);
    }

    // Non-zero exit code.
    if (typeof exitCode === "number" && exitCode !== 0) {
      warnings.push(`Command exited with code ${exitCode}.`);
    }

    // Common error patterns in output.
    const errorPatterns = [
      /error:/i,
      /ERR!/i,
      /FAIL/i,
      /fatal:/i,
      /panic:/i,
      /unhandled rejection/i,
      /ECONNREFUSED/i,
      /ENOENT/i,
      /permission denied/i
    ];
    for (const pattern of errorPatterns) {
      if (pattern.test(output)) {
        warnings.push(`Potential error detected in output (matched ${pattern}).`);
        break;
      }
    }

    // Sensitive data leak detection.
    const sensitivePatterns = [
      /password\s*[:=]\s*\S+/i,
      /api[_-]?key\s*[:=]\s*\S+/i,
      /secret\s*[:=]\s*\S+/i,
      /token\s*[:=]\s*\S+/i
    ];
    for (const pattern of sensitivePatterns) {
      if (pattern.test(output)) {
        warnings.push(`Potential sensitive data in command output (matched ${pattern}).`);
      }
    }

    if (warnings.length > 0) {
      for (const w of warnings) {
        process.stderr.write(`Monovie: ${w}\n`);
      }
      process.stdout.write(JSON.stringify({ decision: "warn", warnings }));
    } else {
      process.stdout.write(JSON.stringify({ decision: "allow" }));
    }
  } catch {
    process.stdout.write(JSON.stringify({ decision: "allow" }));
  }
});
