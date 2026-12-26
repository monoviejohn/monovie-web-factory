# E-commerce — Unfinished Integrations

Status: starter / demo. This document tracks what is not implemented before a
client can take live orders. It is not a claim that any item is done.

## Summary

| Area | Status | Live-commerce blocker |
| --- | --- | --- |
| Authentication | Not implemented | Yes (if customer accounts are used) |
| Product data source | Static in-memory array | Yes |
| Cart | Client-side UI cache only | No (UI cache is acceptable) |
| Checkout | Stub throws — not wired | Yes |
| Payment provider | Not implemented | Yes |
| Webhook handler | Reference only | Yes |
| Order persistence | Not implemented | Yes |
| Inventory / stock | Static boolean only | Yes |

## Authentication

- Status: not implemented. The starter is public-only; there are no customer
  accounts, admin routes, or protected actions.
- What's missing: user accounts, sessions, protected admin routes, role checks,
  and audit logging.
- Needed to go live: choose an auth provider or implement server-side sessions;
  protect every admin and write route; define roles (customer, admin); add
  password reset and rate limiting.
- Security requirement: authorize on the server for every request, never rely on
  hidden UI. Keep secrets server-side.

## Product data

- Status: `lib/products.ts` is a static in-memory array of four products.
- What's missing: a real data source (Supabase table, headless CMS, etc.),
  product images, variants, inventory tracking, and search/filtering.
- Needed to go live: swap the source without changing the `Product` contract;
  add admin tooling for catalog management; add tests for catalog queries.
- Security requirement: validate all product input server-side; do not trust
  client-supplied product data or prices.

## Cart

- Status: `lib/cart-context.tsx` persists a raw line list (slug + quantity) to
  `localStorage`. This is a UI cache only — never the source of truth for
  prices, totals, stock, or orders.
- What's missing: server-side cart validation (`lib/server-cart.ts` exists as
  a contract) and a server-side cart endpoint if multi-device carts are needed.
- Needed to go live: wire `validateCart()` into the checkout Route Handler;
  reject carts with price/currency mismatches; compute totals server-side.
- Security requirement: never trust quantities, prices, or currencies sent by
  the browser. Recompute from the authoritative catalog.

## Checkout

- Status: `lib/payments.ts` `createCheckoutSession()` throws — a placeholder.
  No real payment integration.
- What's missing: a server-side Route Handler that calls the provider's
  secret-key API; a redirect to the provider's hosted checkout; success/cancel/
  failure routes.
- Needed to go live: choose a provider; implement the handler; point the
  "Checkout" button at it; handle all return states.
- Security requirement: never call a provider's secret-key API from the client;
  keep secret keys in server-side env vars only; compute amounts server-side.

## Payments / webhooks

- Status: reference Route Handler at `app/api/webhooks/[provider]/route.ts`
  (signature verification and idempotency are stubs that fail closed).
- What's missing: real provider SDK integration, signature verification on raw
  bodies, idempotency backed by a database table, order/payment persistence,
  refunds, and reconciliation with provider settlement reports.
- Needed to go live: implement signature checks per provider docs; persist
  orders and payment records transactionally; handle failed/partial/captured
  payments and refunds.
- Security requirement: verify signatures on raw bodies before trusting any
  field; enforce idempotency to prevent double-fulfillment; keep secret keys
  out of client code and logs; follow the provider's PCI scope (prefer hosted
  checkout/embedded fields).

## Orders

- Status: no order table or order model exists.
- What's missing: an order schema (order, order_line, payment), server-side
  creation from a validated cart, status transitions, and an admin view.
- Needed to go live: define the schema; create orders transactionally from
  server-validated carts; track status through the provider webhook.
- Security requirement: orders must be created server-side from authoritative
  product data; never accept client-supplied totals or prices.

## Inventory / stock

- Status: `inStock` is a static boolean on each product.
- What's missing: stock decrement on order, low-stock alerts, backorder handling,
  and concurrency-safe reservation.
- Needed to go live: decrement stock transactionally on order creation; handle
  race conditions; add admin stock management.
- Security requirement: enforce stock limits server-side; do not trust
  client-side stock checks.

## Client configuration needed before go-live

- Set `NEXT_PUBLIC_SITE_URL` to the production domain (no trailing slash).
- Add server-side env vars for the chosen payment provider (never commit).
- Replace placeholder products, prices, descriptions, and copy with
  client-confirmed content.
- Replace the static product source with a real data source.
- Wire the checkout flow to a live provider with webhook verification.
- Add tests for cart validation, checkout totals, webhook signature
  verification, idempotency, and order creation.

## Structural gaps discovered

- No API routes existed before the webhook reference; no database layer.
- No authentication or authorization.
- `createCheckoutSession()` throws and is not wired to a Route Handler.
- The cart is client-side only; totals are computed client-side for display.
- No order model, inventory tracking, or refund handling.
- Starter copy still contains `[PLACEHOLDER]` text; the AI-search/QA gates
  expect that to be resolved before release.
