---
name: ecommerce
description: Designs and verifies e-commerce flows including catalog, product pages, cart, checkout, payments, orders, inventory and transactional states.
---

# Ecommerce


## Procedure

1. Confirm product, category, pricing, stock and order requirements.
2. Design data model.
3. Build catalog/category/search.
4. Build product details and variants if needed.
5. Build cart with correct totals.
6. Build checkout with validation.
7. Integrate the approved payment provider.
8. Implement payment success/failure/cancel states.
9. Persist order state safely.
10. Implement notifications where required.
11. Implement admin functions only when required.
12. Run end-to-end sandbox tests.

## Safety

Never claim a payment succeeded based only on client-side state. Use provider verification/webhooks
where the provider requires them.
