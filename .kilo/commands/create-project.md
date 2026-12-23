---
description: "Create a new Monovie Web Factory client repository."
agent: lead-web-producer
---
# Create Project

Create a new Monovie Web Factory client repository.

## Gate 1 — Collect inputs

Ask for:
- client/business name
- project slug
- project type: landing-page, business-website, portfolio, ecommerce, booking-system, web-app
- local parent directory
- GitHub repository visibility
- domain if known
- required integrations

If the user already supplied an answer, do not ask again.

## Gate 2 — Validate

Confirm the project slug is lowercase kebab-case and the destination does not already exist.

## Gate 3 — Bootstrap

Run:

`node scripts/create-project.mjs --name "<slug>" --client "<client>" --type "<type>" --root "<root>" --agent-target kilo`

Do not overwrite an existing directory.

## Gate 4 — GitHub

If the user requests GitHub creation and GitHub CLI is authenticated, run:

`node scripts/setup-github.mjs --dir "<project>" --repo "<slug>" --visibility "<visibility>"`

If GitHub CLI is not authenticated, stop at local repository creation and tell the user to run
`gh auth login`.

## Gate 5 — Kilo Code

The Kilo version of this command must create a client workspace with Kilo support. Run the bootstrap command with `--agent-target kilo` (the Kilo adapter is copied into the new repository, along with the Monovie skills and safety hook). Tell the user to open the generated folder in VS Code with Kilo Code and start a fresh session. Do not claim Kilo is configured until the generated `.kilo/kilo.jsonc`, agents, commands, rules, plugin and `.agents/skills` are present.

## Gate 6 — Production pipeline

After the repository is opened, continue:

`/discover`
→ `/architect`
→ `/design`
→ `/build`
→ `/qa`

Do not deploy automatically. Production deployment requires the `/deploy` workflow and explicit
approval at the production gate.

