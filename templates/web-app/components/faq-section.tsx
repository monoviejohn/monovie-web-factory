import { faq } from "@/lib/site-data";

// Visible FAQ. The same data is emitted as FAQPage JSON-LD (lib/schema.ts); the
// AI-search checker fails if the two stop matching.
export function FaqSection() {
  return (
    <section className="container border-t border-border py-20" aria-labelledby="faq-heading">
      <h2 id="faq-heading" className="font-display text-3xl font-semibold tracking-tight">
        Frequently asked questions
      </h2>
      <div className="mt-10 grid max-w-3xl gap-8">
        {faq.map((item, index) => (
          <div key={index}>
            <h3 className="font-display text-xl font-semibold">{item.question}</h3>
            <p className="mt-2 text-muted-foreground">{item.answer}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
