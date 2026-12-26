# Monovie Web Factory v1.2.1 — Connected Factory

Monovie Web Factory is a reusable production system for building websites and web applications
with Google Antigravity.

Version 1.2 adds the operational layer that v1.0 was missing:

- repository bootstrap
- Git initialization
- optional GitHub repository creation through GitHub CLI
- real project starter templates
- GitHub Actions quality gates
- custom Antigravity plugin package
- custom subagents
- hooks for safe pre/post tool checks
- MCP connection templates and integration guidance
- `/create-project` orchestration
- environment and secret-management contracts
- project-type starter selection
- factory validation

## Important

This package contains no real credentials and does not automatically connect production services.
GitHub CLI, MCP servers, Vercel, Supabase, payment providers and email providers must be
authenticated separately.

## Quick start

1. Open this folder in Antigravity.
2. Read `docs/V1.2-INSTALLATION.md`.
3. Run:

   `node scripts/factory-preflight.mjs`

4. Install the plugin locally:

   `agy plugin install .agents/plugins/monovie-web-factory`

5. Start a new client project:

   `/create-project`

6. Select the project type.
7. Run the resulting `/discover`, `/architect`, `/design`, `/build`, `/qa` pipeline.
8. Push to GitHub and deploy only after release gates pass.

## AI search, privacy and tests (v1.2.1)

- `/ai-search` (skill `ai-search`, rule `09-ai-search.md`) is a release gate for search and AI-assistant
  findability. Required: crawler access, sitemap, indexability, valid JSON-LD matching the visible
  content, a visible FAQ and a recorded Search Console "Settings > Search generative AI" result.
  `/llms.txt` and markdown mirrors are recommended extras and only warn. The checker is
  `.agents/skills/ai-search/scripts/check-ai-search.mjs`; `create-project` copies it into each project.
- The `privacy` skill covers the privacy policy page, form consent checkbox and the optional cookie
  banner (`NEXT_PUBLIC_COOKIE_BANNER=true` for contract Addendum B). `templates/landing-page` is the
  reference implementation.
- Every template ships `npm run test:a11y` (axe-core via Playwright) for WCAG 2.1 AA.
- Factory tests (also run in CI):
  - `node scripts/test-hook.mjs` tests the safety-gate hook (source and plugin copy).
  - `node scripts/test-ai-search.mjs` tests the AI-search checker against a mock site.
- See `CHANGELOG.md` for the full list of changes.

## Keeping the plugin copy in sync

`.agents/rules`, `.agents/skills`, and `.agents/workflows` are mirrored into
`.agents/plugins/monovie-web-factory/` so the plugin can ship them, but
there's no automatic sync — edit the source directories, then run:

`node scripts/sync-plugin.mjs`

`node scripts/factory-preflight.mjs` checks for drift between the two and
fails if they're out of sync; run the sync command above to fix it.

Hooks (`.agents/hooks/safety-gate.mjs`) are not covered by the sync script. After editing the hook,
copy it to `.agents/plugins/monovie-web-factory/hooks/safety-gate.mjs`; `node scripts/test-hook.mjs`
tests both copies and fails if they diverge in behaviour.

## Version lineage

v1.0 = standards, Skills, Rules, Workflows and documentation.

v1.1 = planned repository automation layer.

v1.2 = this implemented Connected Factory: repository bootstrap + CI + plugin + agents + hooks
+ MCP integration architecture.

## Official Antigravity compatibility

The package follows Google's current documented structures:
- workspace Rules: `.agents/rules`
- workspace Skills: `.agents/skills`
- workspace Workflows: slash-command Markdown workflows
- workspace MCP: `.agents/mcp_config.json`
- workspace Agents: `.agents/agents`
- workspace Plugins: `.agents/plugins/<plugin-name>`
