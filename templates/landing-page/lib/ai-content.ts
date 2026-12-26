import { siteUrl } from "@/lib/site";
import { business, faq, home, pages, privacy } from "@/lib/site-data";

// Plain-text/markdown renditions of the site for AI assistants and agents.
// Generated from lib/site-data.ts so they always match the visible page.
// These are recommended extras (the checker only WARNs when they are missing).

// YAML double-quoted scalar: JSON string syntax is valid YAML, so colons,
// quotes and newlines in titles/descriptions can never break the front matter.
const yamlString = (value: string) => JSON.stringify(value);

function frontMatter(title: string, description: string, path: string): string[] {
  return [
    "---",
    `title: ${yamlString(title)}`,
    `description: ${yamlString(description)}`,
    `url: ${yamlString(canonicalUrl(path))}`,
    "---",
    ""
  ];
}

export function canonicalUrl(route: string): string {
  return route === "/" ? `${siteUrl}/` : `${siteUrl}${route.replace(/\/+$/, "")}`;
}

export function mirrorPath(route: string): string {
  const clean = route.replace(/\/+$/, "");
  return `${clean}/index.md`;
}

// Response headers for a mirror: markdown content type, plus a canonical Link
// header pointing at the HTML page so engines credit the real page, not the mirror.
export function mirrorHeaders(route: string): Record<string, string> {
  return {
    "content-type": "text/markdown; charset=utf-8",
    link: `<${canonicalUrl(route)}>; rel="canonical"`
  };
}

export function llmsTxt(): string {
  const lines = [
    `# ${business.name}`,
    "",
    `> ${business.summary}`,
    "",
    `Audience: ${business.audience}`,
    `Location: ${business.location}`,
    `Contact: ${business.contactEmail}`,
    "",
    "## Pages",
    ...pages.map((p) => `- [${p.title}](${siteUrl}${mirrorPath(p.path)}): ${p.description}`),
    "",
    "## Optional",
    `- [Sitemap](${siteUrl}/sitemap.xml)`,
    ""
  ];
  return lines.join("\n");
}

// Markdown mirror of the home page. For each additional route, add a function
// like this and an app/<route>/index.md/route.ts handler.
export function homeMarkdown(): string {
  const lines = [
    ...frontMatter(`${business.name} | ${business.offer}`, business.summary, "/"),
    `# ${home.headline}`,
    "",
    home.subhead,
    "",
    "## Key facts",
    ...home.proofPoints.map((p) => `- ${p.value}: ${p.label}`),
    "",
    `## ${home.sectionHeading}`,
    ...home.reasons.flatMap((r) => ["", `### ${r.title}`, "", r.body]),
    "",
    `## ${home.closingHeading}`,
    "",
    home.closingBody,
    "",
    "## Frequently asked questions",
    ...faq.flatMap((f) => ["", `### ${f.question}`, "", f.answer]),
    ""
  ];
  return lines.join("\n");
}

export function privacyMarkdown(): string {
  const lines = [
    ...frontMatter(`${privacy.title} | ${business.name}`, privacy.intro, "/privacy"),
    `# ${privacy.title}`,
    "",
    privacy.intro,
    ...privacy.sections.flatMap((s) => ["", `## ${s.heading}`, "", s.body]),
    ""
  ];
  return lines.join("\n");
}
