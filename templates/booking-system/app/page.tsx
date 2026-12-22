import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { homeSchema } from "@/lib/schema";
import Link from "next/link";
import { CalendarCheck, Bell, RotateCcw } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

const points = [
  { title: "Real-time availability", body: "Only open slots are shown — no double-bookings.", icon: CalendarCheck },
  { title: "Automatic reminders", body: "Plug in email or SMS once you're ready to go live.", icon: Bell },
  { title: "Easy to reschedule", body: "Clients can find a new slot without calling in.", icon: RotateCcw }
];

export default function Home() {
  return (
    <main>
      <JsonLd data={homeSchema()} />
      <section className="border-b border-border">
        <div className="container grid gap-10 py-20 md:grid-cols-2 md:items-center md:py-28">
          <div>
            <h1 className="font-display text-4xl font-semibold leading-tight md:text-5xl">
              Booking that doesn&apos;t need a phone call.
            </h1>
            <p className="mt-5 max-w-md text-lg text-muted-foreground">
              Clients pick a service, see real open slots, and confirm — all
              before you&apos;ve seen the notification.
            </p>
            <Link
              href="/booking"
              className={buttonVariants({ size: "lg", className: "mt-8" })}
            >
              Book an appointment
            </Link>
          </div>
          <div className="aspect-[4/3] rounded-xl bg-secondary" />
        </div>
      </section>

      <section className="container py-20">
        <div className="grid gap-8 sm:grid-cols-3">
          {points.map(({ title, body, icon: Icon }) => (
            <div key={title}>
              <Icon className="h-6 w-6 text-primary" />
              <h2 className="font-display mt-4 text-lg font-semibold">{title}</h2>
              <p className="mt-1 text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </section>
      <FaqSection />
    </main>
  );
}
