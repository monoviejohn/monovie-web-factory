---
description: Runs the full pre-release quality gate.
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
9. Create/update `docs/QA.md`.
10. Do not mark PASS if a critical test fails.
