import fs from "node:fs";

// ---------------------------------------------------------------------------
// IMPORTANT - what this hook is and is not
//
// This gate is HEURISTIC. It pattern-matches the text of a proposed shell
// command and asks for confirmation on commands that look destructive or that
// affect production. It cannot understand arbitrary shell: variables set on a
// previous line, aliases, scripts that run other commands, encoded payloads and
// many other forms will get past it. Treat it as a speed bump that catches
// common mistakes, not as a security boundary.
//
// The real protection is least privilege: production credentials (Vercel/Supabase/
// database/cloud tokens, deploy keys) must NOT be present in the environment
// the agent runs in. Use scoped, non-production credentials for agent work.
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// Remove the message text of `git commit` commands so words like "prod" or
// "remove" inside a commit message don't trigger the production-keyword check.
// Only the quoted/unquoted message argument is blanked; anything else in the
// command (e.g. `git commit -m "x" && vercel --prod`) is still scanned.
// Messages containing command substitution (`$(...)` other than the standard
// `$(cat <<EOF ... EOF)` heredoc form, or backticks) are left in place so a
// substitution can't be used to hide a dangerous command.
function stripCommitMessages(command) {
  if (!/\bgit\s+commit\b/i.test(command)) return command;
  const messageArg =
    /((?:\s-[a-zA-Z]*m|\s--message)(?:\s+|=))("(?:[^"\\]|\\[\s\S])*"|'[^']*'|[^\s;&|]+)/g;
  return command.replace(messageArg, (whole, flag, message) => {
    const body = message.slice(1, -1);
    const hasSubstitution =
      /`/.test(message) || (/\$\(/.test(message) && !/^\$\(cat\s+<<-?\s*['"]?\w+/.test(body));
    return hasSubstitution ? whole : `${flag}""`;
  });
}

// Split a command line into simple command segments so each `rm` / `git`
// invocation can be inspected on its own.
function segments(command) {
  return command.split(/&&|\|\||[;|\n]/).map((s) => s.trim()).filter(Boolean);
}

function tokens(segment) {
  // Treat ( ) and backticks as separators so `$(rm -rf /)` exposes its `rm`.
  return segment.replace(/[()`]/g, " ").split(/\s+/).map((t) => t.replace(/^['"]+|['"]+$/g, "")).filter(Boolean);
}

// Build/cache directories that are routinely deleted and safe to regenerate.
// Subpaths are safe too (for example .next/cache), as long as they stay inside.
const SAFE_RM_ROOTS = [".next", "node_modules", "dist", "coverage", "out", "build"];

function normalizeTarget(target) {
  return target.replace(/^(\.\/)+/, "").replace(/\/+$/, "");
}

function isSafeRmTarget(target) {
  const normalized = normalizeTarget(target);
  if (normalized.split("/").includes("..")) return false;
  return SAFE_RM_ROOTS.some((root) => normalized === root || normalized.startsWith(root + "/"));
}

function isDangerousRmTarget(target) {
  if (isSafeRmTarget(target)) return false;
  // /, ~, ., .., .git, *, ./something-else, and variable/expansion targets
  // such as $HOME, $PWD, ${HOME}, ${X:-/} (their value is unknown here).
  return /^[\/~.*$]/.test(target);
}

// `rm` is dangerous when it is both recursive and forced (in any flag form,
// including split flags like `-r -f` or `--recursive --force`) and aimed at a
// root/home/dot/glob target that is not on the safe list.
function isDangerousRm(command) {
  for (const segment of segments(command)) {
    const t = tokens(segment);
    const i = t.findIndex((x) => x === "rm" || /\/rm$/.test(x));
    if (i < 0) continue;
    let recursive = false;
    let force = false;
    const targets = [];
    let endOfFlags = false;
    for (const arg of t.slice(i + 1)) {
      if (!endOfFlags && arg === "--") { endOfFlags = true; continue; }
      if (!endOfFlags && arg.startsWith("--")) {
        if (arg === "--recursive") recursive = true;
        if (arg === "--force") force = true;
      } else if (!endOfFlags && /^-[A-Za-z]+$/.test(arg)) {
        if (/[rR]/.test(arg)) recursive = true;
        if (/f/.test(arg)) force = true;
      } else {
        targets.push(arg);
      }
    }
    if (recursive && force && targets.some(isDangerousRmTarget)) return true;
  }
  return false;
}

// `git clean` with any force flag (-f, -fd, -fdx, -xfd, -d -f, --force).
function isDangerousGitClean(command) {
  for (const segment of segments(command)) {
    const t = tokens(segment);
    const i = t.findIndex((x, n) => x === "git" && t[n + 1] === "clean");
    if (i < 0) continue;
    for (const arg of t.slice(i + 2)) {
      if (arg === "--force" || /^-[A-Za-z]*f[A-Za-z]*$/.test(arg)) return true;
    }
  }
  return false;
}

// `git restore .` discards every uncommitted change in the working tree.
// `git restore --staged .` only unstages, so it is allowed.
function isDangerousGitRestore(command) {
  for (const segment of segments(command)) {
    const t = tokens(segment);
    const i = t.findIndex((x, n) => x === "git" && t[n + 1] === "restore");
    if (i < 0) continue;
    const args = t.slice(i + 2);
    const stagedOnly =
      args.some((a) => a === "--staged" || a === "-S") &&
      !args.some((a) => a === "--worktree" || a === "-W");
    if (!stagedOnly && args.some((a) => a === "." || a === "./" || a === ":/")) return true;
  }
  return false;
}

// `DELETE FROM <table>` with no WHERE clause, including when the statement
// is wrapped in quotes (psql -c "DELETE FROM users", sqlite3 db 'DELETE ...').
function hasDeleteWithoutWhere(command) {
  const rx = /DELETE\s+FROM\s+(?:["`]?[\w.]+["`]?)/gi;
  let match;
  while ((match = rx.exec(command)) !== null) {
    const rest = command.slice(match.index + match[0].length).split(/[;"'`\n]/)[0];
    if (!/\bWHERE\b/i.test(rest)) return true;
  }
  return false;
}

// `find ... -delete` and `find ... -exec rm ...` (also -execdir / -ok).
function isDangerousFind(command) {
  for (const segment of segments(command)) {
    const t = tokens(segment);
    const i = t.findIndex((x) => x === "find" || /\/find$/.test(x));
    if (i < 0) continue;
    const args = t.slice(i + 1);
    if (args.includes("-delete")) return true;
    for (let n = 0; n < args.length; n++) {
      if (["-exec", "-execdir", "-ok", "-okdir"].includes(args[n])) {
        const next = args[n + 1] || "";
        if (next === "rm" || /\/rm$/.test(next)) return true;
      }
    }
  }
  return false;
}

// Destructive `git push`: `+ref` (force), `--delete`/`-d`, `:ref` (delete).
function isDangerousGitPush(command) {
  for (const segment of segments(command)) {
    const t = tokens(segment);
    const i = t.findIndex((x, n) => x === "git" && t[n + 1] === "push");
    if (i < 0) continue;
    for (const arg of t.slice(i + 2)) {
      if (arg === "--delete" || arg === "-d") return true;
      if (arg.startsWith("+") && arg.length > 1) return true;
      if (/^:[^\s]/.test(arg)) return true;
    }
  }
  return false;
}

// `git checkout .` (or `git checkout <ref> .`) overwrites every local change.
function isDangerousGitCheckout(command) {
  for (const segment of segments(command)) {
    const t = tokens(segment);
    const i = t.findIndex((x, n) => x === "git" && t[n + 1] === "checkout");
    if (i < 0) continue;
    if (t.slice(i + 2).some((a) => a === "." || a === "./")) return true;
  }
  return false;
}

// `UPDATE <table> SET ...` with no WHERE in the same statement, including
// when the statement is wrapped in quotes. Heuristic: the statement is cut at
// the first ; or newline.
function hasUpdateWithoutWhere(command) {
  const rx = /\bUPDATE\s+(?:["`]?[\w.]+["`]?)\s+SET\b/gi;
  let match;
  while ((match = rx.exec(command)) !== null) {
    const rest = command.slice(match.index + match[0].length).split(/[;\n]/)[0];
    if (!/\bWHERE\b/i.test(rest)) return true;
  }
  return false;
}

// Text inside $(...) and `...` command substitutions (one level, plus one
// nested level), so flags hidden in a substitution are still inspected.
function substitutionBodies(command) {
  const bodies = [];
  const rx = /\$\(([^()]*(?:\([^()]*\)[^()]*)*)\)|`([^`]*)`/g;
  let match;
  while ((match = rx.exec(command)) !== null) bodies.push(match[1] ?? match[2] ?? "");
  return bodies;
}

// Production deploys: `vercel --prod`, `vercel deploy --prod`,
// `vercel --target=production`, and `--prod` on other deploy commands.
// `--prod` on install commands (npm/pnpm install --prod) is not a deploy.
function isProdDeploy(command) {
  // Boundaries are "not part of a word/flag" rather than whitespace, so the flag
  // is still seen inside $(echo --prod), "--prod" and `echo --prod`.
  const prodFlag = (text) =>
    /(?<![\w-])--prod(uction)?(?![\w-])/i.test(text) || /--target[=\s]+["']?production\b/i.test(text);
  const deployTool = (text) => /\b(vercel|netlify|firebase|wrangler|flyctl|surge)\b/i.test(text);
  const deployWord = (text) => /\bdeploy\b/i.test(text);

  for (const segment of segments(command)) {
    if (!prodFlag(segment) && !/--target/i.test(segment)) continue;
    if (prodFlag(segment) && (deployTool(segment) || deployWord(segment))) return true;
  }

  // A flag (or target value) produced inside a command substitution, while a
  // deploy tool appears anywhere in the command.
  if (deployTool(command) || deployWord(command)) {
    for (const body of substitutionBodies(command)) {
      if (prodFlag(body) || (/--target/i.test(command) && /\bproduction\b/i.test(body))) return true;
    }
  }
  return false;
}

// ---------------------------------------------------------------------------
// Gate
// ---------------------------------------------------------------------------

let input = "";
process.stdin.on("data", chunk => input += chunk);
process.stdin.on("end", () => {
  try {
    const payload = JSON.parse(input);
    const rawCommand = payload?.toolCall?.args?.CommandLine || "";
    const command = stripCommitMessages(rawCommand);

    const forceAsk = (reason) =>
      process.stdout.write(JSON.stringify({ decision: "force_ask", reason }));

    // Structured checks (token-aware, order independent).
    if (isDangerousRm(command) || isDangerousGitClean(command) || isDangerousGitRestore(command) ||
        isDangerousFind(command) || isDangerousGitPush(command) || isDangerousGitCheckout(command) ||
        hasDeleteWithoutWhere(command) || hasUpdateWithoutWhere(command) || isProdDeploy(command)) {
      forceAsk("Potentially destructive command detected by Monovie safety gate.");
      return;
    }

    // Each pattern is standalone and order-independent so it catches the
    // dangerous action regardless of how the sentence/command is ordered,
    // and regardless of short vs long flag form.
    const dangerous = [
      // Filesystem deletion
      /rm\s+.*--no-preserve-root/i,
      /:\(\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;\s*:/, // fork bomb

      // Git history / branch destruction
      /git\s+reset\s+--hard/i,
      /git\s+push\s+[^\n]*(--force(?!-with-lease)|(?<!\S)-f(?!\S))/i,
      /git\s+branch\s+-D\b/i,
      /git\s+checkout\s+--\s+\./i,
      /git\s+stash\s+clear/i,

      // Database destruction
      /DROP\s+(DATABASE|SCHEMA|TABLE)/i,
      /TRUNCATE\s+TABLE/i,
      /supabase\s+db\s+reset/i,
      /supabase\s+db\s+push/i,
      /prisma\s+migrate\s+reset/i,
      /prisma\s+db\s+push\b[^\n]*--force-reset/i,

      // Production promotion
      /\bvercel\b[^\n]*\bpromote\b/i,

      // Raw disk writes / filesystem creation
      /\bdd\b[^\n]*\bof=\/dev\//i,
      /\bmkfs(\.\w+)?\b/i,

      // Publishing / exposure
      /npm\s+publish/i,
      /chmod\s+-R?\s*777/i,

      // Piping remote scripts straight into a shell
      /curl[^\n]*\|\s*(sudo\s+)?(bash|sh|zsh)/i,
      /wget[^\n]*\|\s*(sudo\s+)?(bash|sh|zsh)/i,
      /base64\s+(-d|-D|--decode)\b[^\n|]*\|\s*(sudo\s+)?(ba|z)?sh\b/i
    ];

    for (const rx of dangerous) {
      if (rx.test(command)) {
        forceAsk("Potentially destructive command detected by Monovie safety gate.");
        return;
      }
    }

    // Production-impact actions: keyword-based and order independent, so
    // "deploy to production" and "production deploy" both trigger it
    // (the original regex required a specific order and missed the former).
    // Runs on the commit-message-stripped command, so "prod"/"remove" inside
    // a `git commit -m "..."` message no longer triggers it.
    const hasEnvKeyword = /\b(vercel|production|prod)\b/i.test(command);
    const hasActionKeyword = /(deploy|delete|remove|destroy|rollback)/i.test(command);
    if (hasEnvKeyword && hasActionKeyword) {
      forceAsk("Potential production action requires explicit approval.");
      return;
    }

    process.stdout.write(JSON.stringify({ decision: "allow" }));
  } catch {
    process.stdout.write(JSON.stringify({
      decision: "ask",
      reason: "Safety gate could not parse the proposed command."
    }));
  }
});
