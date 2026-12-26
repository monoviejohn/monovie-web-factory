"use client";

/*
 * LOCALSTORAGE IS A UI CACHE ONLY — NOT THE SOURCE OF TRUTH.
 *
 * This context persists the raw line list (slug + quantity) to localStorage
 * so the cart survives a page refresh. It must never be treated as the
 * authority for prices, totals, stock or orders. Recompute prices from the
 * authoritative catalog (lib/products.ts) for display, and recompute and
 * validate totals on the server with lib/server-cart.ts before creating a
 * checkout session or order. Never send localStorage contents to a payment
 * provider as the price authority.
 */

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode
} from "react";
import type { CartLine } from "./types";

interface CartState {
  lines: CartLine[];
}

type CartAction =
  | { type: "add"; slug: string; quantity?: number }
  | { type: "remove"; slug: string }
  | { type: "setQuantity"; slug: string; quantity: number }
  | { type: "hydrate"; lines: CartLine[] };

// UI cache key only. Never use these stored values as pricing or order authority.
const STORAGE_KEY = "cart";

function reducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "hydrate":
      return { lines: action.lines };
    case "add": {
      const quantity = action.quantity ?? 1;
      const existing = state.lines.find((line) => line.slug === action.slug);
      if (existing) {
        return {
          lines: state.lines.map((line) =>
            line.slug === action.slug ? { ...line, quantity: line.quantity + quantity } : line
          )
        };
      }
      return { lines: [...state.lines, { slug: action.slug, quantity }] };
    }
    case "remove":
      return { lines: state.lines.filter((line) => line.slug !== action.slug) };
    case "setQuantity":
      if (action.quantity <= 0) {
        return { lines: state.lines.filter((line) => line.slug !== action.slug) };
      }
      return {
        lines: state.lines.map((line) =>
          line.slug === action.slug ? { ...line, quantity: action.quantity } : line
        )
      };
    default:
      return state;
  }
}

interface CartContextValue {
  lines: CartLine[];
  itemCount: number;
  addItem: (slug: string, quantity?: number) => void;
  removeItem: (slug: string) => void;
  setQuantity: (slug: string, quantity: number) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { lines: [] });

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      // The stored value is untrusted UI cache. Hydrate it for display, then let
      // the server re-validate quantities and totals before checkout.
      try {
        dispatch({ type: "hydrate", lines: JSON.parse(stored) });
      } catch {
        // Ignore malformed data from a previous version of the app.
      }
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.lines));
  }, [state.lines]);

  const value = useMemo<CartContextValue>(
    () => ({
      lines: state.lines,
      itemCount: state.lines.reduce((sum, line) => sum + line.quantity, 0),
      addItem: (slug, quantity) => dispatch({ type: "add", slug, quantity }),
      removeItem: (slug) => dispatch({ type: "remove", slug }),
      setQuantity: (slug, quantity) => dispatch({ type: "setQuantity", slug, quantity })
    }),
    [state.lines]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
