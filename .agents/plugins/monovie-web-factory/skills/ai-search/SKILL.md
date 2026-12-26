---
name: ai-search
description: Makes a site findable by search engines and AI assistants (robots, sitemap, JSON-LD, FAQ, Search Console control, optional llms.txt and markdown mirrors) and verifies it with a pass/fail checker.
---

# AI Search

Applies to every public website before release. This skill defines what is required, what is
recommended, how to build it, and how to prove it. It verifies eligibility and machine-readability.
It never promises that Google or any AI assistant will cite, rank or send traffic to the site, and no
client-facing copy may claim that.

## Required (a failure blocks release)

1. **Crawl access.** `robots.txt` exists, references the sitemap, and does not block search and
   AI-assistant crawlers: Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, Claude-SearchBot,
   Claude-User, PerplexityBot, Perplexity-User. Model-training crawlers (GPTBot, ClaudeBot,
   Google-Extended, Applebot-Extended, CCBot) are allowed by default; blocking them is the client's
   content-licensing decision, produces a warning, and must be recorded in `docs/SEO.md`.
2. **Sitemap.** `/sitemap.xml` lists every public route, using `NEXT_PUBLIC_SITE_URL`.
3. **Indexability.** No `noindex` (meta or `X-Robots-Tag`) on public pages. Unique title and meta
   description on every page; canonical and one `<h1>` per page are checked as warnings.
4. **JSON-LD** on every public page: valid JSON, schema.org context, and no text that is not visible
   on the page. Home page: an entity (`Organization`, `LocalBusiness`, `ProfessionalService` or
   `Person`) and `WebSite`. Every page: a `WebPage` (or a more specific type where it fits). Only
   properties the client has confirmed; never invented ratings, awards or reviews.
5. **Visible FAQ.** At least 3 genuine questions with short factual answers (2-4 sentences), rendered
   on the home page and emitted as `FAQPage` JSON-LD whose text matches the visible text exactly.
   State plainly who the business is, what it offers, for whom and where. Use `--waive faq` only
   when the client confirms an FAQ is inappropriate, and record why.
6. **Search Console evidence.** After deploy, open Search Console > Settings > **Search generative
   AI**. Options: Include, Exclude, Inherit from parent. The default is Inherit. This setting covers
   only Google AI Overviews, AI Mode and Discover AI features; it does not affect ChatGPT, Perplexity or
   other assistants, and it is an eligibility setting, not a guarantee. Record the result in
   `docs/SEO.md` as one of:
   - `Search generative AI control: Include`
   - `Search generative AI control: Inherit - <effective value>` (for example `Inherit - Include`)
   - `Search generative AI control: Not available - <reason> (<YYYY-MM-DD>)` (reason AND date are required)
   - `Exclude` fails unless the client's approval is recorded
     (`Exclude - client approved <name>, <date>`).
   Also verify the property, submit the sitemap and run URL Inspection on the home page.

## Recommended (warnings only, never failures)

Google's May 2026 AI guide says llms.txt and Markdown are not needed for Google generative search.
Keep them as optional agent-readiness extras.

- **`/llms.txt`**: plain text/markdown with an H1 site name, a `>` one-sentence summary and a link
  list covering every sitemap route. All links resolve.
- **Markdown mirrors**: a clean mirror at `<route>/index.md` (home: `/index.md`) served as
  `text/markdown` or `text/plain`, with YAML front matter (title, description, url) whose values are
  quoted strings, the page's real content, no HTML, nav or scripts, and a
  `Link: <canonical-url>; rel="canonical"` response header pointing at the HTML page. Advertise it with
  `<link rel="alternate" type="text/markdown" href="...">`.
- Also warned about: missing favicon or `og:image` on the home page, and any `<form>` without a link
  to the privacy policy and a consent checkbox.

## How to build it (Next.js)

- Keep ONE content source (for example `lib/site-data.ts`). Generate the visible page, JSON-LD and any
  `llms.txt` and mirrors from it so they cannot drift apart.
- `templates/landing-page` is the full reference: `lib/site-data.ts`, `lib/schema.ts`,
  `lib/ai-content.ts`, `components/json-ld.tsx`, `app/robots.ts`, `app/sitemap.ts`, `app/icon.svg`,
  `app/opengraph-image.tsx`, `app/llms.txt/route.ts`, `app/index.md/route.ts`.
- The other templates ship the required pattern (`lib/site.ts`, `lib/site-data.ts`, `lib/schema.ts`,
  `components/json-ld.tsx`, `components/faq-section.tsx`, `app/robots.ts`, `app/sitemap.ts`) and a
  placeholder FAQ; `llms.txt` and mirrors are optional there.
- For every route you add: a sitemap entry, JSON-LD, and (if you keep them) a `llms.txt` link and a mirror.
- Production builds require `NEXT_PUBLIC_SITE_URL`; `lib/site.ts` throws if it is unset.

## Content integrity

Rule 07 applies to schema, FAQ, `llms.txt` and mirrors as much as to the page. Prices, FAQ answers,
credentials, addresses and ratings come from the client or are marked `[PLACEHOLDER]`. The checker
fails while any `[PLACEHOLDER]`, `[Client]` or lorem ipsum text is publicly served on a page.

## Verification

Run the checker (a copy is placed in each new project's `scripts/`; otherwise use the copy in this
skill's `scripts/` folder):

```
node scripts/check-ai-search.mjs http://localhost:3000                       # local production build
node scripts/check-ai-search.mjs https://client.com --docs docs/SEO.md     # after deploy
```

It exits 1 only when a required check fails. WARN items need a written explanation in `docs/SEO.md`.
MANUAL items must be done by a person and recorded.

## Gate

PASS requires: checker exit 0 locally before deploy, checker exit 0 against the live URL with
`--docs docs/SEO.md` after deploy, and the evidence recorded in `docs/SEO.md`. Do not call a failed
required check non-blocking.
