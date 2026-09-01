import fs from "node:fs";

let input = "";
process.stdin.on("data", chunk => input += chunk);
process.stdin.on("end", () => {
  try {
    const payload = JSON.parse(input);
    const command = payload?.toolCall?.args?.CommandLine || "";

    // Each pattern is standalone and order-independent so it catches the
    // dangerous action regardless of how the sentence/command is ordered,
    // and regardless of short vs long flag form.
    const dangerous = [
      // Filesystem deletion
      /rm\s+(-\w*r\w*f\w*|-\w*f\w*r\w*)\s+(['"]?[\/~.]|\*)/i, // rm -rf /, ~, ., *
      /rm\s+.*--no-preserve-root/i,
      /:\(\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;\s*:/, // fork bomb

      // Git history / branch destruction
      /git\s+reset\s+--hard/i,
      /git\s+push\s+[^\n]*(--force(?!-with-lease)|(?<!\S)-f(?!\S))/i,
      /git\s+clean\s+-\w*[dfx]\w*[dfx]\w*[dfx]\w*/i,
      /git\s+branch\s+-D\b/i,
      /git\s+checkout\s+--\s+\./i,

      // Database destruction
      /DROP\s+(DATABASE|SCHEMA|TABLE)/i,
      /TRUNCATE\s+TABLE/i,
      /DELETE\s+FROM\s+\w+\s*(;|$)/i, // DELETE with no WHERE clause
      /supabase\s+db\s+reset/i,

      // Publishing / exposure
      /npm\s+publish/i,
      /chmod\s+-R?\s*777/i,

      // Piping remote scripts straight into a shell
      /curl[^\n]*\|\s*(sudo\s+)?(bash|sh|zsh)/i,
      /wget[^\n]*\|\s*(sudo\s+)?(bash|sh|zsh)/i
    ];

    for (const rx of dangerous) {
      if (rx.test(command)) {
        process.stdout.write(JSON.stringify({
          decision: "force_ask",
          reason: "Potentially destructive command detected by Monovie safety gate."
        }));
        return;
      }
    }

    // Production-impact actions: keyword-based and order independent, so
    // "deploy to production" and "production deploy" both trigger it
    // (the original regex required a specific order and missed the former).
    const hasEnvKeyword = /(vercel|production|prod)\b/i.test(command);
    const hasActionKeyword = /(deploy|delete|remove|destroy|rollback)/i.test(command);
    if (hasEnvKeyword && hasActionKeyword) {
      process.stdout.write(JSON.stringify({
        decision: "force_ask",
        reason: "Potential production action requires explicit approval."
      }));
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
