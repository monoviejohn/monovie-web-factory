---
description: "Runs the full pre-release quality gate."
agent: qa-release
---
# Quality Assurance

Runs the full pre-release quality gate.


## Steps

1. Read project documents.
2. Run the project's type, lint and test commands.
3. Run the production build.
4. Apply `browser-qa`.
5. Apply `responsive-accessibility`.
6. Apply `security-audit`.
7. Check broken routes and links.
8. Check forms and primary user flows.
9. Check legal pages: privacy policy (and terms where applicable) must be real and linked
   from the footer and from any form, or be flagged as a blocker in `docs/QA.md`.
10. Check for placeholder content: search the source and rendered pages for
    `[PLACEHOLDER]`, `[Client]`, lorem ipsum, and placeholder imagery. Any hit at handover is
    a FAIL.
11. Create/update `docs/QA.md`.
12. Do not mark PASS if a critical test fails.

