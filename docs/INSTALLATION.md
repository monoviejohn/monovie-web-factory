# Monovie Web Factory Installation

## 1. Prerequisites

Install:
- Google Antigravity
- Git
- Node.js LTS
- npm/pnpm/yarn (choose one)
- Chrome or another supported browser for browser QA

Verify:
- `git --version`
- `node --version`
- package-manager version

## 2. Open the factory

Open this repository in Antigravity as a workspace.

## 3. Trust and permissions

Review Antigravity project settings before allowing autonomous terminal or file operations.
Keep production access restricted. Google documents project-level terminal execution,
outside-folder access, sandbox mode, and related agent controls. Use the most restrictive
setting compatible with your workflow.

## 4. Global rules

Create `~/.gemini/GEMINI.md` and copy the contents of `templates/global/GEMINI.md`.

## 5. Global skills

Copy only the skills you want globally to:
`~/.gemini/config/skills/<skill-name>/SKILL.md`

Keep project-specific skills inside `.agents/skills/`.

## 6. Workflows

Import/create the workflow Markdown files through Antigravity Customizations > Workflows.
Verify that slash commands appear.

## 7. MCP

Use `.agents/mcp_config.example.json` as a template. Do not add credentials to Git.
Configure only MCP servers you actually use.

## 8. Run preflight

Run:
`node scripts/preflight.mjs`

## 9. Pilot

Create a test project and execute:
`/new-project`
`/discover`
`/architect`
`/design`
`/build`
`/qa`

Only after the pilot succeeds should you use the factory on paid client projects.
