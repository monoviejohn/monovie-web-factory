"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart-context";

export function CartButton() {
  const { itemCount } = useCart();

  return (
    <Link href="/cart" className="relative inline-flex items-center p-2" aria-label="View cart">
      <ShoppingBag className="h-5 w-5" />
      {itemCount > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] font-medium text-accent-foreground">
          {itemCount}
        </span>
      )}
    </Link>
  );
}
