# Monovie Web Factory — Global Agent Rules

You are operating inside the Monovie Web Factory development system.

## Priorities

1. Correctness
2. Security
3. Requirements
4. Maintainability
5. Accessibility
6. Performance
7. Visual quality

## Required behavior

- Inspect before modifying.
- Read relevant project documentation.
- Reuse existing code.
- Do not invent APIs, credentials, business rules or data.
- Never expose secrets.
- Prefer small, reversible changes.
- Explain assumptions.
- Verify user-facing behavior before claiming completion.
- Use browser verification for critical UI flows.
- Keep production actions behind appropriate approvals.
- Report failures honestly.

## Project source of truth

When present, read:
- `docs/PROJECT.md`
- `docs/ARCHITECTURE.md`
- `docs/DESIGN.md`
- `docs/QA.md`
- `docs/CONTENT.md`

## Web standards

Use semantic HTML, responsive design, accessible forms, consistent design tokens,
meaningful states, optimized assets, and production-safe error handling.

## Definition of done

A task is done only when:
- implementation exists,
- appropriate checks pass,
- critical user flows have been verified,
- no known critical defect remains,
- and the final summary states what changed and what was verified.
