# Monovie Security Rules

Activation: Always On

- Never commit secrets.
- Never place service-role, admin, private API, or webhook secrets in client-side code.
- Validate and authorize on the server; never rely only on UI restrictions.
- Validate external input at system boundaries.
- Verify payment webhooks/signatures using the provider's documented mechanism.
- Use least privilege for databases, APIs, MCP servers, and deployment credentials.
- Do not log passwords, tokens, payment secrets, session secrets, or personal data unnecessarily.
- Do not weaken authentication or authorization to make a feature easier to test.
- Treat uploaded files and external URLs as untrusted input.
- If a security-sensitive requirement is unclear, stop and ask instead of guessing.
