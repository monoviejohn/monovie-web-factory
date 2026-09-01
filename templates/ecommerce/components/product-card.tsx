import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/products";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-border"
    >
      <div className="aspect-square bg-secondary" />
      <div className="flex flex-1 flex-col gap-1 p-4">
        <span className="text-xs uppercase tracking-wide text-muted-foreground">
          {product.category}
        </span>
        <h3 className="font-display text-base font-medium">{product.name}</h3>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-medium">{formatPrice(product.price, product.currency)}</span>
          {!product.inStock && (
            <span className="text-xs text-muted-foreground">Sold out</span>
          )}
        </div>
      </div>
    </Link>
  );
}
