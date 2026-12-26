# Changelog

## 1.2.1

AI-search policy, privacy, accessibility, hook and template-coverage fixes.

- **AI-search policy:** required checks (search crawlers allowed, sitemap, indexability, valid JSON-LD
  matching visible content, visible FAQ, Search Console evidence) fail the gate. `/llms.txt` and
  markdown mirrors are recommended extras that only warn. Rule 09, the `ai-search` skill, workflow,
  deploy and handover text updated. Mirrors now send a `Link: <url>; rel="canonical"` header and
  YAML-quote front-matter values.
- **Search Console wording:** "Settings > Search generative AI" with Include / Exclude / Inherit from
  parent (default Inherit); covers Google AI Overviews, AI Mode and Discover AI features only.
  Evidence line accepts `Include` and `Inherit - <effective value>`; `Not available` needs a reason
  and a date; `Exclude` needs recorded client approval.
- **Checker:** new warnings for forms without a privacy link/consent checkbox and for a missing
  favicon or `og:image` on the home page. `node scripts/test-ai-search.mjs` expanded to cover the new
  policy and evidence rules.
- **Privacy (landing-page template):** `/privacy` page with placeholder legal sections, site-wide
  footer link, required unchecked consent checkbox on the sign-up form, optional opt-in cookie banner
  (`NEXT_PUBLIC_COOKIE_BANNER=true`) with a consent gate for analytics.
- **WCAG 2.1 AA (all templates):** `@axe-core/playwright` and `@playwright/test`, `npm run test:a11y`
  and `tests/a11y.spec.ts` scanning every sitemap route.
- **Safety hook:** additional blocks (variable `rm -rf` targets, `find -delete`/`-exec rm`, destructive
  `git push`, `git checkout .`, `git stash clear`, `supabase db push`, prisma resets, `UPDATE` without
  `WHERE`, `vercel promote`, `dd of=/dev/*`, `mkfs`, `base64 -d | sh`); `$(...)` bypass of the
  production-flag check fixed; subpaths of build directories (for example `.next/cache`) no longer
  trigger a false positive. The hook is documented as heuristic. `node scripts/test-hook.mjs` expanded.
- **Template coverage:** business-website, portfolio, ecommerce, booking-system and web-app gain
  `lib/site.ts`, `lib/site-data.ts`, `lib/schema.ts`, `components/json-ld.tsx`,
  `components/faq-section.tsx`, `app/robots.ts`, `app/sitemap.ts` and a placeholder FAQ.
- **Site URL (all templates):** `lib/site.ts` throws in production builds when `NEXT_PUBLIC_SITE_URL`
  is unset (GitHub Actions and Vercel preview builds are exempt); development keeps the localhost
  fallback.
- **Icons / OG (landing-page):** placeholder `app/icon.svg` and text-only `app/opengraph-image.tsx`.
- **Factory CI:** runs the hook and AI-search tests and syntax-checks skill scripts.
- **Docs:** new project checklists `CLIENT-REVIEW.md`, `PERFORMANCE.md`, `SECURITY.md`; README updated.

## 1.2.0

Connected Factory (see `docs/V1.2-INSTALLATION.md`): repository bootstrap, GitHub CLI integration,
starter templates, GitHub Actions, Antigravity plugin, custom agents, safety hooks, MCP integration
architecture, `/create-project` and factory preflight. Fixes applied before the 1.2.1 line:

- Rules `07-content-integrity.md` and `08-brand-identity.md`; `privacy` skill; discovery asks for brand
  personality and visual references; WCAG 2.1 AA verification where contract Addendum B or C applies;
  SEO/deploy additions (favicon, Open Graph, sitemap, robots, Search Console check); QA checks for
  legal pages and placeholder imagery.
- Landing-page template: fake stats and money-back claim removed, `[PLACEHOLDER]` copy, labelled form
  with loading/success/error states, `robots`, `sitemap` and Open Graph metadata.
- `create-project`: safe string replacement, shared project docs copied, plugin-install warning.
- CI workflows: lockfile guard and `npm ci`; ESLint added to all templates.
- Safety hook: production-deploy, split-flag `rm`, `git clean`, `git restore .` and unqualified
  `DELETE` blocks; false-positive fixes; `scripts/test-hook.mjs`.
- Booking template: labelled inputs and a "demo, not saved" confirmation.
- First version of the `ai-search` skill, `/ai-search` workflow, rule 09 and the checker.
