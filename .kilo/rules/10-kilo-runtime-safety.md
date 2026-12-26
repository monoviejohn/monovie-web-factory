# Kilo Runtime, Privacy and Safety

- The Kilo adapter is additive. The canonical Monovie factory assets remain under `.agents/`; do not delete or silently rewrite them.
- Treat `AGENTS.md`, the configured `.kilo/rules/*.md`, and the relevant `.agents/skills/*/SKILL.md` as instructions. Read the project source-of-truth documents before changing application behavior.
- Use Auto Free only for non-confidential work. Kilo warns that Auto Free may route prompts and outputs to third-party providers that log them or use them to improve services. Never send private client source, customer data, personal information, credentials, API keys, real `.env` values or confidential business information to Auto Free.
- The Monovie Kilo plugin blocks direct access to secret-bearing `.env*` files through Kilo file tools and applies the factory's tested shell-command safety gate to Bash calls. These are heuristic guardrails, not a security sandbox. Never rely on them as the only protection.
- Do not run production deployments, database resets/migrations with data-loss flags, destructive Git operations, publishing, domain/DNS changes or other irreversible actions without explicit human approval and a verified target.
- Do not print, read, copy, commit or expose real secret files. `.env.example`, `.env.local.example`, `.env.sample`, `.env.template` and `.env.dist` are templates; real environment files are not.
- Prefer least-privilege MCP servers and scoped non-production credentials. Keep production credentials out of the agent's environment.
- Use Agent Manager Git worktrees for parallel agents that may modify the same repository. Review every worktree diff before merging.
- Do not claim that an agent, MCP server, test, browser check, deployment or quality gate worked unless it was actually run and its result was observed.
