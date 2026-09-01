# Booking System Starter

Appointment scheduling starter with a working service picker, availability
grid, and booking form. This project was initialized from Monovie Web
Factory v1.2.

## What's already built

- Service picker, day/time slot picker, and contact form
  (`components/booking-form.tsx`) reading from `lib/availability.ts`
- A `/booking` page (`app/booking/page.tsx`) that renders the form
- Tailwind CSS + shadcn-style primitives (`components/ui`) + Lucide icons

## What you still need to wire up per project

- **Availability**: `lib/availability.ts`'s `getUpcomingAvailability()` is a
  placeholder schedule generator — it always shows every slot as open. Replace
  it with a real source of truth (a Supabase table of booked slots, or a
  calendar-provider lookup) that accounts for existing bookings before taking
  live appointments.
- **Persistence**: the booking form's "confirm" step only sets local
  component state — it does not save anywhere. Add a Route Handler that
  writes the booking to your datastore (and re-checks the slot is still free
  server-side) before going live.
- **Notifications**: there's no reminder/confirmation email or SMS yet. Wire
  one up once bookings are persisted server-side.
