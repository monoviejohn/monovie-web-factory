---
description: "Upgrade an existing Monovie Web Factory repository safely."
agent: lead-web-producer
---
# Factory Upgrade

Upgrade an existing Monovie Web Factory repository safely.

1. Read PACKAGE-MANIFEST.json and factory.config.json.
2. Inspect current `.agents` structure.
3. Compare against v1.2 requirements.
4. Back up or checkpoint Git before changes.
5. Add missing rules, skills, workflows, agents, hooks and CI.
6. Do not overwrite custom client/project rules without review.
7. Run `node scripts/factory-preflight.mjs`.
8. Report changed files and any manual migration steps.

