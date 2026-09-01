export interface Service {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
  currency: string;
}

export interface DayAvailability {
  date: string; // ISO date, e.g. "2026-09-03"
  label: string; // e.g. "Thu, Sep 3"
  slots: string[]; // e.g. ["09:00", "09:30", ...]
}

// Replace with real services once the business confirms its offering.
export const services: Service[] = [
  { id: "consult", name: "Initial consultation", durationMinutes: 30, price: 0, currency: "NGN" },
  { id: "standard", name: "Standard appointment", durationMinutes: 60, price: 15000, currency: "NGN" },
  { id: "extended", name: "Extended session", durationMinutes: 90, price: 22000, currency: "NGN" }
];

const OPEN_HOUR = 9;
const CLOSE_HOUR = 17;
const SLOT_MINUTES = 30;

/**
 * Generates open time slots for the next `days` business days (Mon–Sat),
 * evenly spaced from opening to closing time. This is a placeholder
 * schedule generator — swap it for real availability (a Supabase table of
 * booked slots, or a calendar-provider lookup) before taking live bookings,
 * since right now every slot always shows as open.
 */
export function getUpcomingAvailability(days = 5, from = new Date()): DayAvailability[] {
  const result: DayAvailability[] = [];
  const cursor = new Date(from);

  while (result.length < days) {
    cursor.setDate(cursor.getDate() + 1);
    const weekday = cursor.getDay();
    if (weekday === 0) continue; // skip Sunday

    const slots: string[] = [];
    for (let minutes = OPEN_HOUR * 60; minutes < CLOSE_HOUR * 60; minutes += SLOT_MINUTES) {
      const h = Math.floor(minutes / 60)
        .toString()
        .padStart(2, "0");
      const m = (minutes % 60).toString().padStart(2, "0");
      slots.push(`${h}:${m}`);
    }

    result.push({
      date: cursor.toISOString().slice(0, 10),
      label: cursor.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
      slots
    });
  }

  return result;
}
