import type { MetadataRoute } from "next";
import { products } from "@/lib/products";
import { siteUrl } from "@/lib/site";
import { pages } from "@/lib/site-data";

// /cart is intentionally excluded: it is not an indexable page.
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = pages.map((page) => ({ url: `${siteUrl}${page.path === "/" ? "/" : page.path}` }));
  const productPages = products.map((product) => ({ url: `${siteUrl}/product/${product.slug}` }));
  return [...staticPages, ...productPages];
}
