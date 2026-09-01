---
description: Performs the final production readiness and deployment sequence.
---

# Production Deployment

Performs the final production readiness and deployment sequence.


## Steps

1. Confirm requirements and acceptance criteria are satisfied.
2. Run `/qa`.
3. Run `/seo`.
4. Run `/performance`.
5. Run `/security`.
6. Inspect Git status and final diff.
7. Confirm production environment configuration without exposing secrets.
8. Build production artifact.
9. Deploy using the approved platform.
10. Open the live site in the browser.
11. Test the primary user/conversion flow.
12. Record deployment details.
13. Only then report release status.
