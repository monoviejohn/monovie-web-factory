import { getProduct } from "./products";
import type { CartLine } from "./types";

/**
 * A cart line as it can arrive from the browser.
 *
 * `CartLine` itself only carries a slug and quantity, but a future client (or
 * a hostile request) may attach price/currency fields. The server must ignore
 * those and use the authoritative catalog values.
 */
export interface ClientCartLine extends CartLine {
  price?: number;
  currency?: string;
}

export interface ValidatedCartLine {
  slug: string;
  name: string;
  quantity: number;
  price: number;
  currency: string;
  lineTotal: number;
  inStock: boolean;
}

export interface CartValidationResult {
  ok: boolean;
  lines: ValidatedCartLine[];
  subtotal: number;
  currency: string | null;
  errors: string[];
  mismatches: string[];
}

const MAX_QUANTITY_PER_LINE = 99;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Validate a client cart and compute totals from the authoritative product
 * catalog.
 *
 * This is the server-side contract for checkout: never trust quantities,
 * prices, currencies or availability sent by the browser. The client cart is
 * only a UI cache (see lib/cart-context.tsx).
 *
 * - Unknown products, non-positive/non-integer quantities and out-of-stock
 *   items are errors.
 * - A line that carries a price or currency different from the catalog is a
 *   mismatch and invalidates the cart.
 * - Mixed currencies are an error; totals are only meaningful in one currency.
 * - Duplicate slugs are merged before validation.
 * - An empty cart is not valid for checkout (validated.length must be > 0).
 *
 * Money is represented as plain numbers here. For real payments, switch to
 * integer minor units and a decimal-safe type (e.g. bigint or a money
 * library) so rounding cannot drift between the cart and the payment provider.
 */
export function validateCart(lines: unknown): CartValidationResult {
  const errors: string[] = [];
  const mismatches: string[] = [];
  const validated: ValidatedCartLine[] = [];

  if (!Array.isArray(lines)) {
    return {
      ok: false,
      lines: [],
      subtotal: 0,
      currency: null,
      errors: ["Cart must be an array."],
      mismatches
    };
  }

  const quantities = new Map<string, number>();
  const sourcesBySlug = new Map<string, ClientCartLine[]>();

  for (const entry of lines) {
    if (!isRecord(entry)) {
      errors.push("Cart contains an invalid line.");
      continue;
    }

    const slug = typeof entry.slug === "string" ? entry.slug.trim() : "";
    const quantity = entry.quantity;

    if (!slug) {
      errors.push("Cart line is missing a product slug.");
      continue;
    }

    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity <= 0) {
      errors.push(`Quantity for "${slug}" must be a positive integer.`);
      continue;
    }

    if (quantity > MAX_QUANTITY_PER_LINE) {
      errors.push(`Quantity for "${slug}" exceeds the maximum of ${MAX_QUANTITY_PER_LINE}.`);
      continue;
    }

    quantities.set(slug, (quantities.get(slug) ?? 0) + quantity);

    const source: ClientCartLine = {
      slug,
      quantity,
      price: typeof entry.price === "number" ? entry.price : undefined,
      currency: typeof entry.currency === "string" ? entry.currency : undefined
    };
    sourcesBySlug.set(slug, [...(sourcesBySlug.get(slug) ?? []), source]);
  }

  const currencies = new Set<string>();

  for (const [slug, quantity] of quantities) {
    const product = getProduct(slug);

    if (!product) {
      errors.push(`Unknown product: "${slug}".`);
      continue;
    }

    if (!product.inStock) {
      errors.push(`"${product.name}" is out of stock.`);
    }

    for (const source of sourcesBySlug.get(slug) ?? []) {
      if (typeof source.price === "number" && source.price !== product.price) {
        mismatches.push(
          `Price mismatch for "${slug}": client sent ${source.price}, catalog is ${product.price}.`
        );
      }
      if (typeof source.currency === "string" && source.currency !== product.currency) {
        mismatches.push(
          `Currency mismatch for "${slug}": client sent ${source.currency}, catalog is ${product.currency}.`
        );
      }
    }

    currencies.add(product.currency);
    validated.push({
      slug,
      name: product.name,
      quantity,
      price: product.price,
      currency: product.currency,
      lineTotal: product.price * quantity,
      inStock: product.inStock
    });
  }

  const subtotal = validated.reduce((sum, line) => sum + line.lineTotal, 0);
  const currency = currencies.size === 1 ? [...currencies][0] : null;

  if (currencies.size > 1) {
    errors.push("Cart contains products in more than one currency.");
  }

  return {
    ok: errors.length === 0 && mismatches.length === 0 && validated.length > 0,
    lines: validated,
    subtotal,
    currency,
    errors,
    mismatches
  };
}