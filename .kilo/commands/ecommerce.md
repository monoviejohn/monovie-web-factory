---
description: "Runs the e-commerce-specific build and verification sequence."
agent: backend-integrations
---
# E-commerce

Runs the e-commerce-specific build and verification sequence.


## Steps

1. Read `docs/PROJECT.md` and `docs/ARCHITECTURE.md`.
2. Apply `ecommerce`.
3. Verify catalog, product, cart, checkout and order model.
4. Implement payment sandbox integration if configured.
5. Test success, failure, cancel and retry states.
6. Verify order persistence and webhook/provider confirmation requirements.
7. Apply `browser-qa`.
8. Apply `security-audit`.
9. Report unresolved commerce risks.

