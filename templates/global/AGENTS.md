# Monovie Client Project — Agent Instructions

You are working in a client project created by Monovie Web Factory. The files in this repository are the source of truth for this client's requirements, content, brand identity and implementation.

## Before changing anything
- Read `docs/PROJECT.md` and the relevant documents in `docs/` (especially `ARCHITECTURE.md`, `DESIGN.md`, `CONTENT.md`, `SEO.md`, `SECURITY.md`, `QA.md` and `DEPLOYMENT.md`).
- Inspect the actual framework, package scripts, installed dependencies and existing application patterns before choosing tools or running commands.
- Do not invent client facts, testimonials, awards, locations, service areas, prices, policies, performance claims, credentials or product details. Use a clearly marked placeholder token and record missing inputs.
- Keep visible website copy consistent with the approved brand/content source documents and the current design brief.

## Quality and delivery
- Follow the Monovie rules in `.kilo/rules/` and use applicable skills under `.agents/skills/`.
- Preserve existing behavior unless the task explicitly authorizes a change. Prefer small, reviewable changes over broad rewrites.
- Run the relevant checks from `package.json`: build, lint, typecheck, unit/integration tests, Playwright tests and accessibility checks where available.
- Use browser evidence for critical user journeys; report what was actually exercised and what remains unverified.
- Update the relevant `docs/` handover, QA, SEO, security, performance and deployment records when the implementation changes.
- Never claim that a check, integration, deployment or fix succeeded unless its output was observed.

## Design handoff enforcement

- Before implementing or modifying any UI, verify `docs/DESIGN-HANDOFF.md` exists, its `status` is `approved`, and its `design_version` matches the version referenced in the project. If the handoff is missing or not approved, stop and request human re-approval before any UI work.
- Consume `docs/DESIGN-HANDOFF.md` and `docs/tokens.json` as the single source of truth for approved design; do not re-invent or override approved designs. Material design deviations require explicit human re-approval recorded in `docs/DESIGN-HANDOFF.md`.
- `qa-release` must validate built pages against `docs/DESIGN-HANDOFF.md` using `@playwright/mcp` at viewports `390x844`, `768x1024`, `1440x900`, and `1920x1080`, plus `npm run test:a11y` and `tests/e2e.spec.ts` where available. Report any viewport or accessibility failure as a release blocker.

## Security and privacy
- Never read, print, expose, commit or transmit real `.env` files, API keys, tokens, passwords, service-role keys, personal information or customer data.
- Use `.env.example` and documented variable names instead of real secret values.
- Keep secrets server-side. Enforce authentication, authorization and input validation on the server; never weaken security to make a test pass.
- Treat payments, bookings, webhooks, production databases, production deployment, domain/DNS changes and destructive Git/filesystem operations as high risk.
- Do not deploy to production or perform irreversible operations without explicit human approval and a verified target.

## Collaboration
- Delegate bounded, independent work to the relevant Monovie specialists when useful.
- Use Agent Manager Git worktrees for parallel work that can modify overlapping files. Review the diff before merging.
- Keep user-facing reports factual: summarize changed files, checks run, evidence, blockers and items requiring client confirmation.
