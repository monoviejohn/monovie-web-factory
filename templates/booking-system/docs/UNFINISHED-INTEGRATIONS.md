# Booking System — Unfinished Integrations

Status: starter / demo. This document tracks what is not implemented before a
client can take live appointments. It is not a claim that any item is done.

## Summary

| Area | Status | Live-booking blocker |
| --- | --- | --- |
| Authentication | Not implemented | Yes |
| Booking Route Handler / persistence | Not implemented | Yes |
| Availability source | Placeholder generator | Yes |
| Double-booking prevention | In-memory starter checker only | Yes |
| Notifications | Not implemented | Yes (if used) |
| Cancellation / rescheduling | Not implemented | Yes |
| Payments / deposits | Not implemented | If deposits are required |

## Authentication

- Status: not implemented. The starter is public-only; there is no login,
  account, staff/admin area, or protected route.
- What's missing: user and staff accounts, sessions, password/SSO flow, password
  reset, role checks, protected admin routes, and audit logging.
- Needed to go live: choose an auth provider or implement server-side sessions;
  protect every admin and write route with an authorization check; define roles
  (customer, staff, admin); add password reset and rate limiting.
- Security requirement: authorize on the server for every request, never rely on
  hidden UI. Hash passwords with a modern algorithm or delegate to a provider.
  Use HttpOnly/Secure/SameSite cookies or secure tokens, protect cookie sessions
  against CSRF, rate-limit authentication, and keep secrets server-side.

## Booking

- Status: client-only demo. `components/booking-form.tsx` keeps the selection in
  local React state and does not save, send, or reserve anything.
- What's missing:
  - a server-side Route Handler (for example `app/api/booking/route.ts`) that
    validates the payload and writes the booking;
  - persistence for bookings, customers, and slots (database table or provider);
  - server-side availability re-check and double-booking prevention;
  - transactional booking creation and idempotent handling of client retries;
  - notifications (confirmation, reminders, changes, cancellations);
  - cancellation and rescheduling flows with policies and race prevention;
  - an admin/staff view of bookings and availability.
- Needed to go live: a real datastore; server-side validation and authorization;
  an atomic booking insert after re-checking the slot; a notification provider;
  cancellation/rescheduling endpoints; per-client timezone handling; tests for
  concurrent and duplicate submissions.
- Security requirement: validate and authorize on the server; re-check
  availability and insert in one transaction; never trust the client's slot,
  price, or identity; rate-limit submissions; protect personal data; do not
  expose other customers' booking details; use HTTPS and server-side secrets.

### Double-booking prevention (starter)

`lib/booking-conflict.ts` provides an `InMemorySlotConflictChecker` with
`isSlotTaken(date, time, serviceId)`, plus demo `reserve`/`release` helpers. It
is per-process only and is not wired into the form.

Production must replace it with a database uniqueness constraint on
`(business_id, service_id, start_date, start_time)` — or a row lock — and insert
the booking in one transaction. The database constraint is what prevents
double-booking across serverless instances, retries, and concurrent requests. An
in-memory map only protects a single process.

## Availability

- Status: `lib/availability.ts` is a deterministic placeholder generator. It
  shows every generated slot as open and does not read existing bookings. It
  now accepts an optional IANA timezone (default `"UTC"`) and computes the
  calendar date and label in that timezone, but the generator itself must still
  be replaced before live bookings.
- What's missing: a `booked_slots` table or calendar-provider free/busy lookup;
  a server-side availability read; per-business timezone, DST, holiday, and
  closure handling; capacity/duration rules; and slot granularity that accounts
  for multi-service bookings.
- Needed to go live: replace `getUpcomingAvailability` with a real query or
  calendar integration; enforce conflicts atomically; cache only safely (or not
  at all) so availability never lags behind bookings.
- Security requirement: treat the calendar/datastore as authoritative; validate
  the timezone identifier; rate-limit availability reads; avoid exposing
  unnecessary internal scheduling data.

## Notifications

- Status: not implemented. There is no confirmation email/SMS, reminder job, or
  delivery logging.
- What's missing: a notification provider, server-side triggers after a booking
  is persisted, templates, delivery/retry handling, and opt-out/unsubscribe
  where required.
- Needed to go live: provider account and server-side credentials; trigger
  notifications only after a committed booking; handle failures and retries;
  include necessary messaging compliance.
- Security requirement: keep provider keys server-side; avoid logging secrets
  and unnecessary personal data; verify any inbound provider webhooks; use
  HTTPS.

## Cancellation / rescheduling

- Status: not implemented. There is no customer or admin cancellation/reschedule
  flow, no slot release, and no policy engine.
- What's missing: cancellation/reschedule endpoints or admin actions, booking
  state transitions, slot release and re-conflict checks, customer/staff
  authorization, notifications, and an audit trail.
- Needed to go live: define cancellation/rescheduling windows and fees with the
  client; implement transactional state changes; recheck the target slot;
  notify both sides where appropriate; handle idempotency and race conditions.
- Security requirement: authorize the booking owner or an authorized staff role;
  prevent double-release/rebooking; make operations idempotent; rate-limit; do
  not trust client-supplied booking ownership.

## Payments / deposits

- Status: not implemented. There is no payment provider, deposit flow, webhook,
  or payment record.
- What's missing: checkout/deposit session creation, server-side API keys, a
  webhook handler with signature verification and idempotency, a payment/booking
  record, refunds, and reconciliation with provider settlement reports.
- Needed to go live: choose a provider; create payment sessions server-side from
  an authoritative amount; verify webhooks on raw bodies; persist payment status
  transactionally; handle failed/partial/captured payments and refunds.
- Security requirement: never trust client-supplied amounts; verify provider
  signatures on raw bodies; keep secret keys out of client code and logs; use
  idempotent webhook handling; follow the provider's PCI scope (prefer hosted
  checkout/embedded fields). Use the ecommerce reference webhook as a starting
  point, not as a production order store.

## Client configuration needed before go-live

- Set `BUSINESS_TIMEZONE` to the client's IANA timezone (for example
  `Africa/Lagos`) and pass it to `getUpcomingAvailability`; `"UTC"` is only the
  starter default.
- Replace placeholder services, durations, prices, and availability rules with
  client-confirmed data.
- Choose and provision the datastore, notification provider, and any payment
  provider.
- Add server-only environment variables for credentials. Never commit real
  secrets or `.env` values.
- Add tests for timezone dates, duplicate/conflicting submissions, and
  validation failures.

## Structural gaps discovered

- No API routes or database layer; the booking form is entirely client-side.
- No authentication or authorization.
- The conflict checker is in-memory and not shared across serverless instances.
- Availability ignores bookings, holidays, and provider calendars.
- No notifications, cancellation, or rescheduling workflows.
- The `/booking` page description and other starter copy still contain
  `[PLACEHOLDER]` text; the AI-search/QA gates expect that to be resolved.