import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { pages } from "@/lib/site-data";

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((page) => ({ url: `${siteUrl}${page.path === "/" ? "/" : page.path}` }));
}
