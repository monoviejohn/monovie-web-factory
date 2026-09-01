import type { Product } from "./types";

// Replace this with a real data source (Supabase table, headless CMS, etc.)
// once the product catalog is finalized. The shape in `Product` is the
// contract the rest of the storefront (grid, detail page, cart) is built
// against, so swapping the source here shouldn't require touching those.
export const products: Product[] = [
  {
    slug: "woven-tote",
    name: "Woven market tote",
    price: 18500,
    currency: "NGN",
    description:
      "Hand-woven from durable raffia, built to carry a full day's market run without stretching out of shape.",
    category: "Bags",
    inStock: true
  },
  {
    slug: "indigo-wrap-skirt",
    name: "Indigo wrap skirt",
    price: 24000,
    currency: "NGN",
    description:
      "Hand-dyed indigo cotton, cut generously for a comfortable wrap fit. Each piece varies slightly in pattern.",
    category: "Clothing",
    inStock: true
  },
  {
    slug: "brass-hoop-earrings",
    name: "Brass hoop earrings",
    price: 9500,
    currency: "NGN",
    description: "Lightweight cast brass hoops with a hand-finished matte edge.",
    category: "Jewelry",
    inStock: true
  },
  {
    slug: "clay-serving-bowl",
    name: "Clay serving bowl",
    price: 15000,
    currency: "NGN",
    description: "Wheel-thrown stoneware, glazed in small batches — no two are identical.",
    category: "Home",
    inStock: false
  }
];

export function getProduct(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(amount);
}
