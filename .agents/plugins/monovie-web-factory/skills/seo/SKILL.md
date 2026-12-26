---
name: seo
description: Audits and implements technical and on-page SEO for production websites.
---

# Seo


## Checklist

- unique titles
- descriptions
- canonical URLs where needed
- correct headings
- semantic HTML
- crawlable links
- sitemap
- robots rules
- Open Graph/Twitter metadata
- image alt text
- clean URLs
- structured data when justified
- indexability
- no accidental noindex
- correct site URL
- favicon and app icon (`app/icon.*`, `app/apple-icon.*` or equivalent) present and rendering
- Open Graph tags: `og:title`, `og:description`, `og:image`, `og:url`, plus `twitter:card`
- sitemap generated and reachable at `/sitemap.xml`
- robots rules reachable at `/robots.txt` and referencing the sitemap
- AI searchability (JSON-LD, FAQ, search/AI-crawler access and the Search Console
  "Settings > Search generative AI" evidence; llms.txt and markdown mirrors are recommended extras)
  is enforced by the `ai-search` skill and the `/ai-search` gate; apply it alongside this checklist
