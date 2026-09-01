# E-commerce Starter

Storefront starter with a working catalog, product pages, and a persistent
cart. This project was initialized from Monovie Web Factory v1.2.

## What's already built

- Product grid (`app/page.tsx`) and detail pages (`app/product/[slug]`)
  reading from `lib/products.ts`
- Cart state (`lib/cart-context.tsx`) persisted to `localStorage`, with
  quantity controls on `/cart`
- Tailwind CSS + shadcn-style primitives (`components/ui`) + Lucide icons

## What you still need to wire up per project

- **Catalog source**: `lib/products.ts` ships with sample products. Replace
  it with a real data source (Supabase table, headless CMS) once the catalog
  is finalized — keep the `Product` shape in `lib/types.ts` as the contract.
- **Payments**: `lib/payments.ts` is a typed stub, not a live integration —
  it throws on purpose. Implement `createCheckoutSession` against a real
  provider (Paystack/Flutterwave for NGN, Stripe otherwise) from a server-side
  Route Handler once you have live API keys. See the comment at the top of
  that file for the exact steps.
- **Orders**: there's no order-persistence layer yet. Add one once checkout
  is wired to a real provider's webhook.
