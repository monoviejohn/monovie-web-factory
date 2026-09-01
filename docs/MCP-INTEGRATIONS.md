# MCP Integration Plan

Antigravity supports MCP for live context and safe external actions. The factory deliberately
starts with an empty `.agents/mcp_config.json` because MCP servers and authentication vary by
account, provider and project.

## Recommended order

### Tier 1 — GitHub
Use the Antigravity MCP Store when an appropriate GitHub server is available.
Use it for repository context, issues, pull requests and code search where needed.

### Tier 2 — Supabase
Connect only to the project/database that the current client requires.
Prefer read-only schema inspection during architecture and development.
Enable write actions only when the workflow explicitly needs them.

### Tier 3 — Deployment
Connect a trusted deployment/logging server if available.
Do not grant production destructive operations by default.

### Tier 4 — Project management
Optional: Notion/Linear or another trusted project-management MCP.

## Security

- Never paste production tokens into source files.
- Prefer OAuth or Antigravity's secure authentication flow where supported.
- Use separate development and production credentials.
- Start with read-only capabilities.
- Keep `.agents/mcp_config.json` free of secrets when possible.
- Review permissions before enabling write actions.

## Store-first policy

Prefer the Antigravity MCP Store for supported services. Use custom JSON only for trusted servers
that are not available through the Store.
