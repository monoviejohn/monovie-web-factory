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

## Design handoff enforcement (Kilo Code)

- Before implementing or modifying any UI, `lead-web-producer`, `ui-specialist`, and `backend-integrations` must verify `docs/DESIGN-HANDOFF.md` exists, its `status` is `approved`, and its `design_version` matches the version referenced in the project. If the handoff is missing or not approved, stop and request human re-approval before any UI work.
- Consume `docs/DESIGN-HANDOFF.md` and `docs/tokens.json` as the single source of truth for approved design; do not re-invent or override approved designs. Material design deviations require explicit human re-approval recorded in `docs/DESIGN-HANDOFF.md`.
- `qa-release` must validate built pages against `docs/DESIGN-HANDOFF.md` using `@playwright/mcp` at viewports `390x844`, `768x1024`, `1440x900`, and `1920x1080`, plus `npm run test:a11y` and `tests/e2e.spec.ts` where available. Report any viewport or accessibility failure as a release blocker.
