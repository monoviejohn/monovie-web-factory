"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart-context";

export function AddToCartButton({ slug, inStock }: { slug: string; inStock: boolean }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  if (!inStock) {
    return (
      <Button size="lg" disabled>
        Sold out
      </Button>
    );
  }

  return (
    <Button
      size="lg"
      onClick={() => {
        addItem(slug);
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
      }}
    >
      {added ? "Added" : "Add to cart"}
    </Button>
  );
}
