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
 * The business's IANA timezone, for example "Africa/Lagos",
 * "Europe/London" or "America/New_York". Configure this per client and pass
 * it to getUpcomingAvailability; "UTC" is the starter default only. Keep the
 * value in server-side config so every visitor sees the same calendar.
 */
export const BUSINESS_TIMEZONE = "UTC";

/**
 * Returns the calendar date for `date` as seen in `timeZone`, formatted as
 * "YYYY-MM-DD". Reading the date parts with Intl (instead of slicing
 * toISOString()) avoids the UTC off-by-one when a local time near midnight
 * falls on the previous or next calendar day elsewhere.
 */
function calendarDateInTimeZone(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);

  const part = (type: "year" | "month" | "day") =>
    parts.find((entry) => entry.type === type)?.value ?? "";

  return `${part("year")}-${part("month")}-${part("day")}`;
}

function addDaysToDateKey(dateKey: string, days: number): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + days));
  return next.toISOString().slice(0, 10);
}

function timeZoneOffsetMs(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  }).formatToParts(instant);

  const read = (type: string) => Number(parts.find((entry) => entry.type === type)?.value ?? "0");
  const asUtc = Date.UTC(
    read("year"),
    read("month") - 1,
    read("day"),
    read("hour"),
    read("minute"),
    read("second")
  );

  return asUtc - instant.getTime();
}

/**
 * Returns an instant that falls on `dateKey` (YYYY-MM-DD) inside `timeZone`.
 * Used only to render the label with the same timezone as the date key; the
 * date key itself is the source of truth.
 */
function instantOnCalendarDay(dateKey: string, timeZone: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  let candidate = new Date(Date.UTC(year, month - 1, day, 12));

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const offset = timeZoneOffsetMs(candidate, timeZone);
    const local = new Date(candidate.getTime() - offset);
    const localKey = calendarDateInTimeZone(local, timeZone);
    if (localKey === dateKey) return local;

    const direction = dateKey < localKey ? -1 : 1;
    candidate = new Date(candidate.getTime() + direction * 24 * 60 * 60 * 1000);
  }

  return candidate;
}

/**
 * Generates open time slots for the next `days` business days (Mon–Sat),
 * evenly spaced from opening to closing time. This is a placeholder
 * schedule generator — swap it for real availability (a Supabase table of
 * booked slots, or a calendar-provider lookup) before taking live bookings,
 * since right now every slot always shows as open.
 *
 * `timezone` is the business's IANA timezone and must be configured per
 * client. The date and label are computed in that timezone so a slot near
 * local midnight is not reported as the previous calendar day.
 *
 * Before going live, replace this generator with a server-side availability
 * lookup that accounts for existing bookings (Supabase `booked_slots` table
 * or a calendar-provider free/busy query) and enforce slot conflicts with a
 * database unique constraint plus a transactional insert (or row lock).
 */
export function getUpcomingAvailability(
  days = 5,
  from = new Date(),
  timezone = "UTC"
): DayAvailability[] {
  const result: DayAvailability[] = [];
  let dateKey = calendarDateInTimeZone(new Date(from), timezone);

  while (result.length < days) {
    dateKey = addDaysToDateKey(dateKey, 1);
    const [year, month, day] = dateKey.split("-").map(Number);
    const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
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
      date: dateKey,
      label: instantOnCalendarDay(dateKey, timezone).toLocaleDateString("en-US", {
        timeZone: timezone,
        weekday: "short",
        month: "short",
        day: "numeric"
      }),
      slots
    });
  }

  return result;
}
