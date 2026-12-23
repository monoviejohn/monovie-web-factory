---
description: "Runs the security gate."
agent: qa-release
---
# Security Audit

Runs the security gate.


## Steps

1. Apply `security-audit`.
2. Inspect environment variable usage.
3. Inspect authentication and authorization.
4. Inspect server actions/API routes.
5. Inspect payment/webhook handling where applicable.
6. Inspect database permissions/policies where applicable.
7. Fix authorized issues.
8. Update `docs/SECURITY.md`.

