import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { pageSchema } from "@/lib/schema";
import { business, privacy } from "@/lib/site-data";

// Every [PLACEHOLDER] below is unconfirmed legal copy. Replace it with the
// client's real policy (or flag it as a release blocker). The QA gate fails
// while any [PLACEHOLDER] text remains. Do not invent legal or compliance claims.
export const metadata: Metadata = {
  title: `${privacy.title} | ${business.name}`,
  description: privacy.intro,
  alternates: { canonical: "/privacy", types: { "text/markdown": "/privacy/index.md" } }
};

export default function PrivacyPage() {
  return (
    <main className="container max-w-3xl py-24">
      <JsonLd
        data={pageSchema({ path: "/privacy", name: privacy.title, description: privacy.intro })}
      />
      <h1 className="font-display text-4xl font-medium tracking-tight">{privacy.title}</h1>
      <p className="mt-4 text-muted-foreground">{privacy.intro}</p>
      {privacy.sections.map((section) => (
        <section key={section.heading} className="mt-10">
          <h2 className="font-display text-2xl font-medium">{section.heading}</h2>
          <p className="mt-3 text-muted-foreground">{section.body}</p>
        </section>
      ))}
      <p className="mt-12">
        <Link href="/" className="underline underline-offset-4">
          Back to home
        </Link>
      </p>
    </main>
  );
}
