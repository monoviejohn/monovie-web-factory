---
name: responsive-accessibility
description: Audits responsive layouts and accessibility fundamentals across mobile, tablet, desktop, keyboard and screen-reader-oriented semantics.
---

# Responsive Accessibility


## Procedure

1. Inspect responsive breakpoints.
2. Test primary pages at narrow, medium and wide widths.
3. Check overflow and touch targets.
4. Check headings and landmark structure.
5. Check labels and form errors.
6. Check focus states and keyboard navigation.
7. Check color contrast and non-color cues.
8. Check alt text.
9. Check reduced-motion behavior where animation exists.
10. Record defects and fix them before release when practical.
11. When the contract addendum is B or C, WCAG 2.1 AA conformance is required: verify it with
    axe-core on every public route, plus the manual keyboard and screen-reader-semantics checks
    above. Every template ships `@axe-core/playwright` and a `tests/a11y.spec.ts` that scans each
    route in `/sitemap.xml` and fails on serious or critical violations: run `npm run test:a11y`
    (first time: `npx playwright install chromium`). Add any public route that is not in the sitemap
    to `extraRoutes` in that spec. Automated checks cover only part of WCAG, so the manual checks are
    still required. Record the tool, version, routes tested and results in `docs/QA.md`. Unresolved AA
    violations block release.
