# Monovie Core Engineering Rules

Activation: Always On

## Mission

Build maintainable, production-quality web software. Prefer the smallest correct change over
large rewrites.

## Before changing code

1. Inspect the repository structure.
2. Read the relevant project documentation.
3. Identify existing components, utilities, data models, tests, and integrations.
4. Reuse existing patterns before creating new ones.
5. State assumptions when requirements are ambiguous.

## Implementation

- Use TypeScript unless the project explicitly requires another language.
- Prefer server-side execution for secrets and privileged operations.
- Keep components focused and reusable.
- Keep business logic out of presentational components where practical.
- Avoid unnecessary dependencies.
- Do not invent APIs, database tables, environment variables, or business rules.
- Never expose secrets to the client.
- Do not silently remove working functionality.
- Do not perform broad refactors unrelated to the requested task.

## Completion

Never claim a task is complete until the appropriate checks have been run and results reported.
