import { Zap } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { JsonLd } from "@/components/json-ld";
import { SignupForm } from "@/components/signup-form";
import { homeSchema } from "@/lib/schema";
import { faq, home } from "@/lib/site-data";

// All copy lives in lib/site-data.ts so the page, JSON-LD, llms.txt and the
// markdown mirror stay identical. Every [PLACEHOLDER] is an unconfirmed fact:
// replace it with client-confirmed copy. The QA and AI-search gates fail while
// any [PLACEHOLDER] or [Client] text remains.
export default function Home() {
  return (
    <main>
      <JsonLd data={homeSchema()} />

      <section className="relative overflow-hidden border-b border-border">
        <div className="container grid gap-12 py-24 md:grid-cols-[1.2fr_1fr] md:items-center md:py-32">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-1.5 text-sm text-muted-foreground">
              <Zap className="h-4 w-4 text-accent" />
              {home.eyebrow}
            </div>
            <h1 className="font-display text-5xl font-medium leading-[1.05] tracking-tight md:text-7xl">
              {home.headline}
            </h1>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">{home.subhead}</p>
            <SignupForm />
            <p className="mt-3 text-sm text-muted-foreground">{home.afterSignup}</p>
          </div>
          <div className="flex aspect-square w-full max-w-md items-center justify-center justify-self-center rounded-2xl border border-dashed border-border bg-secondary text-sm text-muted-foreground md:justify-self-end">
            {home.heroImage}
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-secondary/40">
        <div className="container grid gap-8 py-14 sm:grid-cols-3">
          {home.proofPoints.map(({ value, label }, index) => (
            <div key={index}>
              <div className="font-display text-3xl font-medium">{value}</div>
              <div className="text-sm text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="container py-24">
        <h2 className="font-display max-w-lg text-3xl font-medium tracking-tight md:text-4xl">
          {home.sectionHeading}
        </h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {home.reasons.map((reason, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle>{reason.title}</CardTitle>
                <CardDescription>{reason.body}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section className="container border-t border-border py-24" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="font-display text-3xl font-medium tracking-tight">
          Frequently asked questions
        </h2>
        <div className="mt-10 grid max-w-3xl gap-8">
          {faq.map((item, index) => (
            <div key={index}>
              <h3 className="font-display text-xl font-medium">{item.question}</h3>
              <p className="mt-2 text-muted-foreground">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-border">
        <div className="container flex flex-col items-start gap-6 py-20 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-3xl font-medium tracking-tight">{home.closingHeading}</h2>
            <p className="mt-2 text-muted-foreground">{home.closingBody}</p>
          </div>
          <a href="#signup" className={buttonVariants({ size: "lg" })}>
            {home.cta}
          </a>
        </div>
      </section>
    </main>
  );
}
