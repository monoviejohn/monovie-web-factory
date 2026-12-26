# Monovie AI Search Rule

Activation: Always On

- Every public website must satisfy the REQUIRED part of the `ai-search` skill before it is called
  release-ready: search crawlers allowed in robots.txt, a sitemap, indexable pages, valid JSON-LD
  that matches the visible content, a visible FAQ (waivable with a recorded client reason), and a
  recorded Search Console "Search generative AI" result in `docs/SEO.md`.
- `/llms.txt` and markdown mirrors are RECOMMENDED, not required. Their absence is a warning, never
  a failure. Google's May 2026 AI guide says llms.txt and Markdown are not needed for Google
  generative search; keep them as optional agent-readiness extras.
- Build the page, JSON-LD and any optional `llms.txt` and mirrors from one content source so they match.
- Schema, `llms.txt` and mirrors follow the content-integrity rule: no invented facts.
- Never promise or imply that the site will be cited by, or rank in, any search engine or AI
  assistant. These checks verify eligibility and machine-readability only.
- A failing REQUIRED `/ai-search` check blocks `/deploy` and `/handover`. Do not call a failed
  required check non-blocking.
