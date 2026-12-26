# Monovie Shell Execution Rule

Activation: Always On

## Shell selection

- Prefer Git Bash (`bash.exe`) for all command execution on Windows. Git Bash is the
  canonical shell for this factory and is verified by `factory-preflight.mjs`.
- Fall back to PowerShell only when Git Bash is unavailable; never assume `sh`.
- Detect available shells before running platform-specific commands.

## Autonomous execution

- Routine read-only and build commands (lint, typecheck, build, test, git status/diff/log)
  may execute without approval per the configured Kilo permission policy.
- Risky operations (installs, commits, pushes, deploys, migrations, destructive commands)
  require explicit human approval.
- Never pipe remote scripts directly into a shell.
- Never expose secrets in command output or logs.

## Output capture

- Capture stdout and stderr for diagnosis.
- Redact any value that looks like a secret, token, or credential before logging.
- On failure, report the command, exit code, and relevant output; propose a safe recovery.

## Consistency

- Generated projects inherit this rule via the Kilo adapter sync.
- Keep shell assumptions documented so agents do not silently switch shells.