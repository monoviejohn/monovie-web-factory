// Canonical site URL, used for metadata, robots.txt and sitemap.xml.
//
// Production builds MUST set NEXT_PUBLIC_SITE_URL (no trailing slash). Falling
// back to localhost in production would publish a sitemap, canonical URLs and
// structured data that point at the wrong host, so this throws instead.
// Development keeps the localhost fallback. GitHub Actions builds and Vercel
// preview builds are exempt so CI and previews still build without a domain.
function resolveSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  const isProduction = process.env.NODE_ENV === "production";
  const isCiOrPreview =
    process.env.GITHUB_ACTIONS === "true" || process.env.VERCEL_ENV === "preview";

  if (isProduction && !isCiOrPreview) {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL is not set. Set it to the production URL (for example " +
        "https://www.example.com, no trailing slash) in the deployment environment before building."
    );
  }
  return "http://localhost:3000";
}

export const siteUrl = resolveSiteUrl();
