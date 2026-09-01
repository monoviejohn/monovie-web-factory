import { Zap, Timer, Users, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const stats = [
  { value: "14", label: "Days until doors close", icon: Timer },
  { value: "2,300+", label: "People on the waitlist", icon: Users },
  { value: "100%", label: "Money-back if it's not for you", icon: ShieldCheck }
];

const reasons = [
  {
    title: "Built for one outcome",
    body: "Every screen exists to move someone from curious to signed up. Nothing competes with that."
  },
  {
    title: "Live in a week",
    body: "Replace this copy, connect your form, point your domain at it. No redesign required."
  },
  {
    title: "Numbers you can trust",
    body: "Analytics wired in from day one, so you know exactly which line got someone to convert."
  }
];

export default function Home() {
  return (
    <main>
      <section className="relative overflow-hidden border-b border-border">
        <div className="container grid gap-12 py-24 md:grid-cols-[1.2fr_1fr] md:items-center md:py-32">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-1.5 text-sm text-muted-foreground">
              <Zap className="h-4 w-4 text-accent" />
              Enrollment opens for a limited window
            </div>
            <h1 className="font-display text-5xl font-medium leading-[1.05] tracking-tight md:text-7xl">
              Get on the list before this closes.
            </h1>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">
              A single, focused page for your next drop, cohort, or early-access
              window — built to convert, not to impress.
            </p>
            <form className="mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
              <input
                type="email"
                required
                placeholder="you@example.com"
                className="h-12 flex-1 rounded-md border border-border bg-background px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              <Button size="lg" type="submit">
                Reserve my spot
              </Button>
            </form>
            <p className="mt-3 text-sm text-muted-foreground">
              No spam. One email when doors open.
            </p>
          </div>
          <div className="relative aspect-square w-full max-w-md justify-self-center rounded-2xl bg-gradient-to-br from-primary to-accent md:justify-self-end" />
        </div>
      </section>

      <section className="border-b border-border bg-secondary/40">
        <div className="container grid gap-8 py-14 sm:grid-cols-3">
          {stats.map(({ value, label, icon: Icon }) => (
            <div key={label} className="flex items-start gap-4">
              <Icon className="mt-1 h-6 w-6 shrink-0 text-primary" />
              <div>
                <div className="font-display text-3xl font-medium">{value}</div>
                <div className="text-sm text-muted-foreground">{label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container py-24">
        <h2 className="font-display max-w-lg text-3xl font-medium tracking-tight md:text-4xl">
          Why people finish this form instead of closing the tab
        </h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {reasons.map((reason) => (
            <Card key={reason.title}>
              <CardHeader>
                <CardTitle>{reason.title}</CardTitle>
                <CardDescription>{reason.body}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-t border-border">
        <div className="container flex flex-col items-start gap-6 py-20 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-3xl font-medium tracking-tight">
              Doors close in 14 days.
            </h2>
            <p className="mt-2 text-muted-foreground">
              Join now and we&apos;ll email you the moment it&apos;s time.
            </p>
          </div>
          <Button size="lg">Reserve my spot</Button>
        </div>
      </section>
    </main>
  );
}
