import type { Metadata } from "next";
import Link from "next/link";

// Every [PLACEHOLDER] below is unconfirmed legal copy. Replace it with the
// client&apos;s real policy (or flag it as a release blocker). Do not invent
// legal or compliance claims (GDPR, NDPR, CCPA, etc.). The QA gate fails
// while any [PLACEHOLDER] text remains.
export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "[PLACEHOLDER: one-sentence summary of this policy, confirmed by the client]"
};

export default function PrivacyPage() {
  return (
    <main className="container max-w-3xl py-24">
      <h1 className="font-display text-4xl font-medium tracking-tight">Privacy Policy</h1>
      <p className="mt-4 text-muted-foreground">
        [PLACEHOLDER: one-sentence summary of this policy, confirmed by the client]
      </p>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-medium">Who we are</h2>
        <p className="mt-3 text-muted-foreground">
          [PLACEHOLDER: legal business name, address and contact, confirmed by client]
        </p>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-medium">What personal data we collect</h2>
        <p className="mt-3 text-muted-foreground">
          [PLACEHOLDER: list the data collected, for example the email address entered in any form]
        </p>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-medium">Why we use it</h2>
        <p className="mt-3 text-muted-foreground">
          [PLACEHOLDER: purposes and legal basis, confirmed by client or their lawyer]
        </p>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-medium">Who we share it with</h2>
        <p className="mt-3 text-muted-foreground">
          [PLACEHOLDER: processors and third parties, confirmed by client]
        </p>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-medium">How long we keep it</h2>
        <p className="mt-3 text-muted-foreground">
          [PLACEHOLDER: retention period, confirmed by client]
        </p>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-medium">Your rights</h2>
        <p className="mt-3 text-muted-foreground">
          [PLACEHOLDER: rights and how to exercise them, as required for the client&apos;s markets]
        </p>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-medium">Cookies and analytics</h2>
        <p className="mt-3 text-muted-foreground">
          [PLACEHOLDER: cookies and analytics actually used, and the consent choice offered]
        </p>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-medium">Contact</h2>
        <p className="mt-3 text-muted-foreground">
          [PLACEHOLDER: privacy contact email, confirmed by client]
        </p>
      </section>
      <p className="mt-12">
        <Link href="/" className="underline underline-offset-4">
          Back to home
        </Link>
      </p>
    </main>
  );
}
