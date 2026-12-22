"use client";

import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { services, getUpcomingAvailability } from "@/lib/availability";
import { Button } from "@/components/ui/button";

export function BookingForm() {
  const availability = useMemo(() => getUpcomingAvailability(5), []);
  const [serviceId, setServiceId] = useState(services[0].id);
  const [date, setDate] = useState(availability[0]?.date);
  const [time, setTime] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const selectedDay = availability.find((day) => day.date === date);

  if (confirmed) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-lg border border-border bg-secondary/40 p-8">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <Check className="h-5 w-5" />
        </div>
        <h2 className="font-display text-xl font-semibold">Request received (demo, not saved)</h2>
        <p className="text-muted-foreground">
          {selectedDay?.label} at {time}: nothing was saved or sent. A confirmation would
          normally be sent by email or SMS here once this form is wired to a backend.
        </p>
      </div>
    );
  }

  return (
    <form
      className="space-y-8"
      onSubmit={(event) => {
        event.preventDefault();
        // This is a client-only mock: it doesn't persist anywhere yet.
        // Wire this submit handler to a Route Handler that writes to your
        // datastore (and checks the slot is still free) before going live.
        setConfirmed(true);
      }}
    >
      <div>
        <h2 className="font-display mb-3 text-lg font-semibold">1. Choose a service</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {services.map((service) => (
            <button
              type="button"
              key={service.id}
              onClick={() => setServiceId(service.id)}
              className={cn(
                "rounded-lg border p-4 text-left transition-colors",
                serviceId === service.id
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/40"
              )}
            >
              <div className="font-medium">{service.name}</div>
              <div className="mt-1 text-sm text-muted-foreground">
                {service.durationMinutes} min
                {service.price > 0
                  ? ` · ₦${service.price.toLocaleString()}`
                  : " · Free"}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-display mb-3 text-lg font-semibold">2. Pick a day</h2>
        <div className="flex flex-wrap gap-2">
          {availability.map((day) => (
            <button
              type="button"
              key={day.date}
              onClick={() => {
                setDate(day.date);
                setTime(null);
              }}
              className={cn(
                "rounded-md border px-4 py-2 text-sm",
                date === day.date
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border hover:border-primary/40"
              )}
            >
              {day.label}
            </button>
          ))}
        </div>
      </div>

      {selectedDay && (
        <div>
          <h2 className="font-display mb-3 text-lg font-semibold">3. Pick a time</h2>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {selectedDay.slots.map((slot) => (
              <button
                type="button"
                key={slot}
                onClick={() => setTime(slot)}
                className={cn(
                  "rounded-md border px-2 py-2 text-sm",
                  time === slot
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border hover:border-accent/40"
                )}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="font-display mb-3 text-lg font-semibold">4. Your details</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="booking-name" className="mb-1.5 block text-sm font-medium">
              Full name
            </label>
            <input
              id="booking-name"
              name="name"
              autoComplete="name"
              required
              placeholder="Full name"
              className="h-11 w-full rounded-md border border-border bg-background px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>
          <div>
            <label htmlFor="booking-email" className="mb-1.5 block text-sm font-medium">
              Email
            </label>
            <input
              id="booking-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="Email"
              className="h-11 w-full rounded-md border border-border bg-background px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>
        </div>
      </div>

      <Button size="lg" type="submit" disabled={!time}>
        Confirm booking
      </Button>
    </form>
  );
}
