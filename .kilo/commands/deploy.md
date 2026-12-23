---
description: "Performs the final production readiness and deployment sequence."
agent: lead-web-producer
---
# Production Deployment

Performs the final production readiness and deployment sequence.


## Steps

1. Confirm requirements and acceptance criteria are satisfied.
2. Run `/qa`.
3. Run `/seo`.
4. Run `/ai-search` against a local production build. The required AI-search checks must PASS
   before deployment; a required FAIL blocks the deploy. (`/llms.txt` and markdown mirrors are
   recommended extras and only produce warnings.)
5. Run `/performance`.
6. Run `/security`.
7. Inspect Git status and final diff.
8. Confirm production environment configuration without exposing secrets
   (including `NEXT_PUBLIC_SITE_URL` set to the production URL).
9. Build production artifact.
10. Deploy using the approved platform.
11. Open the live site in the browser.
12. Test the primary user/conversion flow.
13. Confirm the favicon/app icon, OG tags, `/sitemap.xml` and `/robots.txt` on the live URL.
14. Run `node scripts/check-ai-search.mjs <live-url> --docs docs/SEO.md` against the live URL.
    It must exit 0. Fix and redeploy on any FAIL.
15. Complete the Search Console steps (verify property, submit sitemap, URL Inspection, and open
    Settings > Search generative AI: Include / Exclude / Inherit from parent, default Inherit) and
    record the result in `docs/SEO.md` as `Search generative AI control: Include`,
    `Inherit - <effective value>`, or `Not available - <reason> (<YYYY-MM-DD>)`. `Exclude` needs
    recorded client approval. Leaving it unrecorded fails the gate. The setting covers only Google AI
    Overviews, AI Mode and Discover AI features, not ChatGPT or Perplexity.
16. Record deployment details.
17. Only then report release status.

