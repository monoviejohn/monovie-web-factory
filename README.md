# Monovie Web Factory v1.2.0 — Connected Factory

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

## Keeping the plugin copy in sync

`.agents/rules`, `.agents/skills`, and `.agents/workflows` are mirrored into
`.agents/plugins/monovie-web-factory/` so the plugin can ship them, but
there's no automatic sync — edit the source directories, then run:

`node scripts/sync-plugin.mjs`

`node scripts/factory-preflight.mjs` checks for drift between the two and
fails if they're out of sync; run the sync command above to fix it.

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
