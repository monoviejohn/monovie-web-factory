"use client";

import { useState } from "react";
import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { getProduct, formatPrice } from "@/lib/products";
import { createCheckoutSession } from "@/lib/payments";
import { Button } from "@/components/ui/button";

export default function CartPage() {
  const { lines, setQuantity, removeItem } = useCart();
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const rows = lines
    .map((line) => ({ line, product: getProduct(line.slug) }))
    .filter((row): row is { line: typeof row.line; product: NonNullable<typeof row.product> } =>
      Boolean(row.product)
    );

  const subtotal = rows.reduce((sum, row) => sum + row.product.price * row.line.quantity, 0);
  const currency = rows[0]?.product.currency ?? "NGN";

  async function handleCheckout() {
    setCheckoutError(null);
    try {
      const session = await createCheckoutSession(lines);
      window.location.href = session.redirectUrl;
    } catch (error) {
      setCheckoutError(
        error instanceof Error
          ? error.message
          : "Checkout isn't wired up to a payment provider yet."
      );
    }
  }

  if (rows.length === 0) {
    return (
      <main className="container py-20 text-center">
        <h1 className="font-display text-2xl font-semibold">Your cart is empty</h1>
        <Link href="/" className="mt-4 inline-block text-sm underline">
          Continue browsing
        </Link>
      </main>
    );
  }

  return (
    <main className="container py-16">
      <h1 className="font-display text-2xl font-semibold">Your cart</h1>
      <div className="mt-8 divide-y divide-border border-y border-border">
        {rows.map(({ line, product }) => (
          <div key={product.slug} className="flex items-center gap-4 py-5">
            <div className="h-20 w-20 shrink-0 rounded-md bg-secondary" />
            <div className="flex-1">
              <h2 className="font-medium">{product.name}</h2>
              <p className="text-sm text-muted-foreground">
                {formatPrice(product.price, product.currency)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                aria-label="Decrease quantity"
                className="rounded-md border border-border p-1.5"
                onClick={() => setQuantity(product.slug, line.quantity - 1)}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-6 text-center text-sm">{line.quantity}</span>
              <button
                aria-label="Increase quantity"
                className="rounded-md border border-border p-1.5"
                onClick={() => setQuantity(product.slug, line.quantity + 1)}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              aria-label="Remove item"
              className="p-2 text-muted-foreground hover:text-foreground"
              onClick={() => removeItem(product.slug)}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-col items-end gap-3">
        <div className="flex w-full max-w-xs justify-between text-lg font-medium">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal, currency)}</span>
        </div>
        <Button size="lg" className="w-full max-w-xs" onClick={handleCheckout}>
          Checkout
        </Button>
        {checkoutError && (
          <p className="max-w-xs text-right text-sm text-muted-foreground">{checkoutError}</p>
        )}
      </div>
    </main>
  );
}
