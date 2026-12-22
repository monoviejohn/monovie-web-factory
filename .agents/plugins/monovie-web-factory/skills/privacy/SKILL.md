---
name: privacy
description: Implements and verifies privacy basics for client sites: privacy policy page, consent on forms, and cookie banner where contract Addendum B applies.
---

# Privacy


## Procedure

1. Inventory personal data collected: forms, analytics, cookies, third-party embeds, payments.
2. Create a `/privacy` page. Use the client's confirmed legal copy; if none exists, mark every
   unconfirmed section `[PLACEHOLDER: client/legal to confirm]` and flag it. Do not invent
   legal or compliance claims.
3. Link the privacy policy from the footer on every page and from every form
   (`templates/landing-page`: `app/privacy/page.tsx`, `components/site-footer.tsx`).
4. Add a consent checkbox to every form that collects personal data (unchecked by default,
   `required`, with a label that links to the privacy policy). Do not submit without it.
5. Collect only the fields the stated purpose needs. Do not log personal data unnecessarily.
6. Where contract Addendum B applies, enable the cookie banner:
   - `templates/landing-page` ships `components/cookie-banner.tsx`. It is mounted by `app/layout.tsx`
     only when `NEXT_PUBLIC_COOKIE_BANNER=true`; set that variable in the deployment environment
     (and `.env`) for every Addendum B project. It defaults to `false`. Other templates must copy the
     component and mount it the same way.
   - the banner is opt-in: Accept and Reject are the same style and size, keyboard accessible
   - no analytics or other non-essential script may load before consent: wrap each in
     `<ConsentGate>` from the same file
   - the choice is stored and can be changed later through the footer "Cookie settings" link
     (`CookieSettingsButton`, rendered by `components/site-footer.tsx` when the banner is enabled)
   - replace the `[PLACEHOLDER]` banner wording with client-confirmed text
7. Verify in the browser: policy page loads, links resolve, forms block submit without
   consent, and the banner behaves as above.
8. Record results and any open legal questions in `docs/QA.md`.

## Gate

No form collects personal data without a linked privacy policy and a consent checkbox. Legal
copy that is not client-confirmed is flagged, never presented as final.
