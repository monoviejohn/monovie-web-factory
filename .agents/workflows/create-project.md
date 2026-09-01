---
description: Create a new Monovie Web Factory client repository.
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

`node scripts/create-project.mjs --name "<slug>" --client "<client>" --type "<type>" --root "<root>"`

Do not overwrite an existing directory.

## Gate 4 — GitHub

If the user requests GitHub creation and GitHub CLI is authenticated, run:

`node scripts/setup-github.mjs --dir "<project>" --repo "<slug>" --visibility "<visibility>"`

If GitHub CLI is not authenticated, stop at local repository creation and tell the user to run
`gh auth login`.

## Gate 5 — Antigravity

Tell the user to open the newly created repository as an Antigravity Project/workspace.
Do not pretend the agent can create an Antigravity desktop Project if the current tool surface
does not expose that operation.

## Gate 6 — Production pipeline

After the repository is opened, continue:

`/discover`
→ `/architect`
→ `/design`
→ `/build`
→ `/qa`

Do not deploy automatically. Production deployment requires the `/deploy` workflow and explicit
approval at the production gate.
