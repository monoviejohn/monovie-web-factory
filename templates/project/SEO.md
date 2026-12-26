# SEO and AI Search Record

This document is the project's single source of truth for technical SEO and AI-search
readiness. It is updated before release (local checks) and again after deploy
(live checks plus post-deploy Search Console evidence). No client-facing copy
may promise citation, ranking, or traffic from any search engine or AI assistant.

## CI Gates

- Local pre-deploy: `node scripts/check-ai-search.mjs http://localhost:3000`.
  Required checks run; Search Console evidence is MANUAL at this stage.
- Post-deploy live: `node scripts/check-ai-search.mjs <live-url> --docs docs/SEO.md`.
  This must exit 0 after the client records the Search generative AI result in section 7.
- Placeholder release gate: `node scripts/check-placeholders.mjs --root .`.
  Run after the client confirms content; it fails on bracketed placeholder
  markers, client-name markers or lorem ipsum.

## 1. Robots.txt status

- File served at: [PLACEHOLDER: /robots.txt] — confirm reachable on production
- Search/retrieval crawlers allowed (not blocked): [PLACEHOLDER: Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User]
- Training crawlers (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot): [PLACEHOLDER: allowed by default, or blocked — client content-licensing decision; record who decided and when]
- Sitemap referenced in robots.txt: [PLACEHOLDER: yes — /sitemap.xml]
- Disallowed paths: [PLACEHOLDER: list any Disallow rules; none must block public routes]
- Crawler decision recorded by: [PLACEHOLDER: name, date]

## 2. Sitemap location

- Sitemap URL: [PLACEHOLDER: https://www.example.com/sitemap.xml]
- Generated from: NEXT_PUBLIC_SITE_URL (production value required; localhost is a dev-only fallback and must not ship)
- Lists every public route: [PLACEHOLDER: confirm route coverage]
- Submitted to Search Console: [PLACEHOLDER: yes/no — date]

## 3. JSON-LD structured data

- Home page entity type: [PLACEHOLDER: Organization | LocalBusiness | ProfessionalService | Person]
- Home page WebSite schema: [PLACEHOLDER: present]
- Every page WebPage (or more specific type where it fits): [PLACEHOLDER: confirm per route]
- @context: schema.org on all blocks: [PLACEHOLDER: confirm]
- JSON-LD text matches visible page text exactly: [PLACEHOLDER: confirm]
- No invented ratings, awards, reviews, prices, or statistics: [PLACEHOLDER: all values client-confirmed]
- Routes with JSON-LD: [PLACEHOLDER: list all public routes]

## 4. FAQ presence

- Visible FAQ on home page: [PLACEHOLDER: yes — N questions]
- FAQPage JSON-LD emitted: [PLACEHOLDER: yes]
- Schema text matches visible text exactly: [PLACEHOLDER: confirm]
- FAQ waived: [PLACEHOLDER: no — or yes, with client-confirmed reason: ...]
- Questions (at least 3 required): [PLACEHOLDER: Q1, Q2, Q3 ...]
- Answers (2-4 sentences, factual, client-confirmed): [PLACEHOLDER]

## 5. Canonical URL

- Production domain (NEXT_PUBLIC_SITE_URL): [PLACEHOLDER: https://www.example.com, no trailing slash]
- One canonical <link rel="canonical"> per page: [PLACEHOLDER: confirm]
- Self-referencing canonical: [PLACEHOLDER: confirm]
- No localhost or preview domain in production metadata: [PLACEHOLDER: confirm]

## 6. Open Graph metadata

- og:title: [PLACEHOLDER]
- og:type: [PLACEHOLDER: website]
- og:url (canonical): [PLACEHOLDER]
- og:image: [PLACEHOLDER: must be present on home page — WARN-only if missing]
- og:description: [PLACEHOLDER]
- Twitter card metadata: [PLACEHOLDER: optional]

## 7. Search Console — "Search generative AI" evidence (POST-DEPLOY, record manually)

REQUIRED: this slot must be filled after deploy by a person. It is not populated by CI
and cannot be pre-filled with a real value before the property exists.

- Property verified: [PLACEHOLDER: yes/no — date]
- Sitemap submitted: [PLACEHOLDER: yes/no — date]
- URL Inspection on home page: [PLACEHOLDER: done/not done — date]
- Search generative AI control: [PLACEHOLDER: Include | Inherit - <effective value> | Not available - <reason> (YYYY-MM-DD)]
  - "Exclude" fails unless client approval is recorded: "Exclude - client approved <name>, <date>"
- Recorded in docs/SEO.md: [PLACEHOLDER: yes/no — date]

Notes on Search Console > Settings > Search generative AI:
- Options: Include, Exclude, Inherit from parent. The default is Inherit.
- It covers only Google AI Overviews, AI Mode and Discover AI features. It does not affect
  ChatGPT, Perplexity or other assistants.
- It is an eligibility setting. It does not guarantee inclusion or traffic, and does not
  improve normal rankings by itself.
- "Inherit" must name the effective value. "Not available" needs a reason AND a date.
- Never promise or imply the site will be cited by or rank in any search engine or AI
  assistant.

## 8. llms.txt status (RECOMMENDED — warning only, never a failure)

- Served at /llms.txt: [PLACEHOLDER: yes/no]
- Starts with H1 site name: [PLACEHOLDER]
- Blockquote one-sentence summary: [PLACEHOLDER]
- Links to every sitemap route, all links resolve: [PLACEHOLDER]
- Content type text/plain or text/markdown: [PLACEHOLDER]
- No [PLACEHOLDER]/[Client] text: [PLACEHOLDER]

## 9. Markdown mirror status (RECOMMENDED — warning only, never a failure)

- Mirror served at <route>/index.md (home: /index.md): [PLACEHOLDER]
- Served as text/markdown or text/plain: [PLACEHOLDER]
- YAML front matter (title, description, url as quoted strings): [PLACEHOLDER]
- Link: <canonical-url>; rel="canonical" response header: [PLACEHOLDER]
- <link rel="alternate" type="text/markdown"> on the HTML page: [PLACEHOLDER]
- No HTML, nav or scripts in mirror body: [PLACEHOLDER]
