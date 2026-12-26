import { siteUrl } from "@/lib/site";
import { business, faq } from "@/lib/site-data";

const orgId = `${siteUrl}/#organization`;
const websiteId = `${siteUrl}/#website`;

export function webPageSchema(page: { path: string; name: string; description: string }) {
  const url = page.path === "/" ? `${siteUrl}/` : `${siteUrl}${page.path}`;
  return {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: page.name,
    description: page.description,
    isPartOf: { "@id": websiteId }
  };
}

// JSON-LD for the home page, built from the same data that renders the page.
// Add only properties you can source from the client (address, sameAs, etc.).
export function homeSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: business.name,
        url: siteUrl,
        description: business.summary
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: siteUrl,
        name: business.name,
        publisher: { "@id": orgId }
      },
      webPageSchema({
        path: "/",
        name: `${business.name} | ${business.offer}`,
        description: business.summary
      }),
      {
        "@type": "FAQPage",
        mainEntity: faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer }
        }))
      }
    ]
  };
}

// JSON-LD for any other public page.
export function pageSchema(page: { path: string; name: string; description: string }) {
  return { "@context": "https://schema.org", "@graph": [webPageSchema(page)] };
}
