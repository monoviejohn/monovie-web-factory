---
description: "Runs the AI-searchability gate (robots, sitemap, indexability, JSON-LD, FAQ, Search Console evidence; llms.txt and mirrors recommended)."
agent: seo-specialist
---
# AI Search Gate

Runs the AI-searchability gate and records the evidence in `docs/SEO.md`.

## Steps

1. Read `docs/PROJECT.md`, `docs/CONTENT.md` and `docs/SEO.md`.
2. Apply `ai-search`.
3. Inventory the public routes. For each, confirm a sitemap entry and JSON-LD; confirm the home page
   has a visible FAQ with matching `FAQPage` JSON-LD. Build whatever is missing.
4. Confirm `robots` allows the search and AI-assistant crawlers and references the sitemap.
5. Confirm all content in schema, FAQ and any optional `llms.txt`/mirrors comes from the client or is
   marked `[PLACEHOLDER]` (rule 07).
6. Ensure `scripts/check-ai-search.mjs` exists in the project; if not, copy it from the plugin's
   `skills/ai-search/scripts/` folder.
7. Build and start the production site locally (`NEXT_PUBLIC_SITE_URL` set, `npm run build`, then
   `npm start`).
8. Run `node scripts/check-ai-search.mjs http://localhost:3000`. Fix every FAIL and re-run until it
   exits 0. `/llms.txt` and markdown mirrors are recommended: warnings for them do not block, but
   either build them or note why not. Explain every WARN in `docs/SEO.md`.
9. Update `docs/SEO.md` (AI Search Evidence section): routes covered, checker result and date,
   crawler decisions, waivers with reasons.
10. After deployment (called from `/deploy`): run
    `node scripts/check-ai-search.mjs <live-url> --docs docs/SEO.md`. Open Search Console > Settings >
    Search generative AI (Include / Exclude / Inherit from parent; default Inherit), record
    `Search generative AI control: ...` in `docs/SEO.md`, and re-run until it exits 0.
11. Do not mark PASS while any REQUIRED check FAILs or the Search Console result is unrecorded. Never
    claim the site will be cited or ranked by Google or any AI assistant.

