---
name: deployment
description: Prepares and verifies production deployment for a web project, including environment variables, build, domain and post-deploy checks.
---

# Deployment


## Procedure

1. Confirm release gates.
2. Confirm clean Git state.
3. Confirm production environment variables exist without exposing values.
4. Confirm database migrations/policies.
5. Run production build.
6. Deploy through the approved platform.
7. Open the production URL.
8. Test the primary conversion/user flow.
9. Check logs and critical integrations.
10. Record deployment details in `docs/DEPLOYMENT.md`.
