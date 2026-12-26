# Monovie Web Factory — Kilo Code workspace instructions

You are working inside Monovie Web Factory, a reusable production system for client websites and web applications.

## Source of truth and compatibility
- Read `README.md` and relevant documents under `docs/` before changing factory behavior.
- The canonical, cross-tool factory assets remain under `.agents/`: original agents, rules, skills, workflows, hooks, MCP examples and the Antigravity plugin. Preserve them; this Kilo adapter is additive.
- Kilo-native generated copies live under `.kilo/`. After changing `.agents/agents`, `.agents/rules` or `.agents/workflows`, run `node scripts/sync-kilo.mjs`. After changing canonical rules, skills or workflows, also run `node scripts/sync-plugin.mjs` so the Antigravity plugin mirror remains current.
- Kilo discovers Agent Skills in `.agents/skills/` directly. Keep all skill files, references and bundled scripts there; do not flatten or manually duplicate them into `.kilo/`.
- The two adapter-only agents (`security-auditor` and `seo-specialist`) are maintained in `.kilo/agents/` because the source Antigravity configuration currently defines four agents.

## Factory workflow
- Use the existing slash commands such as `/create-project`, `/discover`, `/architect`, `/design`, `/build`, `/qa`, `/security`, `/seo`, `/ai-search`, `/performance`, `/client-review` and `/deploy` as appropriate.
- For Kilo-created client repositories, `/create-project` must pass `--agent-target kilo`. The generator copies the Kilo setup, canonical `.agents` skills and the Kilo safety hook into the new workspace.
- Inspect real project scripts and dependencies before executing commands. Never assume a package script or integration exists.
- For factory changes, run `node scripts/sync-plugin.mjs`, `node scripts/sync-kilo.mjs`, `node scripts/factory-preflight.mjs`, `node scripts/test-hook.mjs`, `node scripts/test-kilo-plugin.mjs` and `node scripts/test-ai-search.mjs` as applicable.
- Never claim completion without reporting the checks actually run and their results.

## Specialist delegation
- `lead-web-producer` coordinates larger project lifecycles and release gates.
- `ui-specialist` handles interface design, responsive behavior and accessibility.
- `backend-integrations` handles databases, authentication, APIs, payments, email, storage and server/client boundaries.
- `qa-release` handles browser QA, release checks and performance validation.
- `security-auditor` performs read-only security reviews.
- `seo-specialist` handles technical SEO and AI-search readiness.
- Parallelize independent tasks. Use Agent Manager Git worktrees when two or more agents may edit the same project; review every diff before merging.

## Security and release safety
- Never read, print, commit or expose real `.env` files, API keys, OAuth tokens, service-role keys, private credentials or customer secrets. `.env.example` and documented template variants are safe.
- Never move secrets into client-side code or logs. Validate and authorize on the server.
- Treat payments, booking availability, webhooks, production databases, production deployments and domain/DNS changes as high risk.
- Do not run destructive Git, database, filesystem or publishing commands without explicit human approval and a verified target. The Kilo safety plugin delegates command checks to the canonical, regression-tested `.agents/hooks/safety-gate.mjs`; it is a heuristic guardrail, not a security sandbox.
- Do not deploy to production automatically. Use staging and release gates first, then obtain explicit approval.

## Free-model privacy
- The project defaults main, small/background and subagent inference to Kilo Auto Free to avoid paid inference.
- Kilo warns that Auto Free may route prompts and outputs to external providers that log them or use them to improve services. Never send real client source code, private credentials, customer data, personal information or confidential business material to Auto Free.
- If a task involves sensitive data, use a properly configured local model or an approved provider/privacy arrangement. If a free model is rate-limited, choose another model explicitly marked Free; do not silently switch to a paid model.
