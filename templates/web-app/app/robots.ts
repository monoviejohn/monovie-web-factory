import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// Search and AI-assistant crawlers: must stay allowed (the AI-search gate fails
// if any of these are blocked), otherwise the site cannot be found or quoted.
const searchCrawlers = [
  "Googlebot",
  "Bingbot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User"
];

// Model-training crawlers: allowed by default. Blocking them is the client's
// content-licensing decision, not a technical one; if the client opts out,
// move them to a Disallow rule and record the decision in docs/SEO.md.
const trainingCrawlers = ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: [...searchCrawlers, ...trainingCrawlers], allow: "/" }
    ],
    sitemap: `${siteUrl}/sitemap.xml`
  };
}
