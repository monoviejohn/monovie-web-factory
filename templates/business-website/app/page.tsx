import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { homeSchema } from "@/lib/schema";
import { MapPin, Phone, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const services = [
  {
    title: "Consultation",
    body: "A first conversation to understand what you need before we recommend anything."
  },
  {
    title: "Full service",
    body: "The complete job, done properly, with clear pricing agreed before we start."
  },
  {
    title: "Ongoing care",
    body: "Ask about maintenance plans so the work stays done long after we leave."
  }
];

const hours = [
  { day: "Monday – Friday", time: "8:00 AM – 6:00 PM" },
  { day: "Saturday", time: "9:00 AM – 3:00 PM" },
  { day: "Sunday", time: "Closed" }
];

export default function Home() {
  return (
    <main>
      <JsonLd data={homeSchema()} />
      <section className="border-b border-border">
        <div className="container grid gap-10 py-20 md:grid-cols-2 md:items-center md:py-28">
          <div>
            <h1 className="font-display text-4xl leading-tight md:text-6xl">
              Work you can hand over and stop worrying about.
            </h1>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">
              We&apos;ve served this neighborhood for years. Tell us what you need
              and we&apos;ll give you a straight answer, not a sales pitch.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg">Book a consultation</Button>
              <Button size="lg" variant="outline">
                Call us
              </Button>
            </div>
          </div>
          <div className="aspect-[4/3] rounded-lg bg-secondary" />
        </div>
      </section>

      <section className="container py-20">
        <h2 className="font-display text-3xl md:text-4xl">What we do</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {services.map((service) => (
            <Card key={service.title} className="bg-transparent">
              <CardHeader>
                <CardTitle className="font-display text-xl font-normal">
                  {service.title}
                </CardTitle>
                <CardDescription>{service.body}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-secondary/50">
        <div className="container py-16">
          <blockquote className="font-display max-w-2xl text-2xl leading-snug md:text-3xl">
            &ldquo;They showed up on time, explained the pricing clearly, and the
            work has held up two years later. That&apos;s all I wanted.&rdquo;
          </blockquote>
          <p className="mt-4 text-sm text-muted-foreground">
            A customer, three streets over
          </p>
        </div>
      </section>

      <section className="container grid gap-10 py-20 md:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl md:text-4xl">Visit or call</h2>
          <div className="mt-6 space-y-4 text-muted-foreground">
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 shrink-0 text-primary" />
              <span>14 Market Road, your town</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-5 w-5 shrink-0 text-primary" />
              <span>(000) 000-0000</span>
            </div>
          </div>
        </div>
        <div>
          <h2 className="font-display flex items-center gap-2 text-3xl md:text-4xl">
            <Clock className="h-6 w-6 text-primary" />
            Hours
          </h2>
          <dl className="mt-6 space-y-2 text-muted-foreground">
            {hours.map((row) => (
              <div key={row.day} className="flex justify-between border-b border-border py-2">
                <dt>{row.day}</dt>
                <dd>{row.time}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <FaqSection />
    </main>
  );
}
