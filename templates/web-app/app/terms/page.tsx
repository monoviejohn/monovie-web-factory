import type { Metadata } from "next";
import Link from "next/link";

// [PLACEHOLDER: client-specific legal review required - do not publish as final legal advice]
// Every [PLACEHOLDER] below is unconfirmed legal copy. Replace it with the
// client's real terms (or flag it as a release blocker). Do not invent
// legal or compliance claims.
export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "[PLACEHOLDER: client-specific legal review required - do not publish as final legal advice]"
};

export default function TermsPage() {
  return (
    <main className="container max-w-3xl py-24">
      <h1 className="font-display text-4xl font-medium tracking-tight">Terms of Service</h1>
      <p className="mt-4 text-muted-foreground">
        [PLACEHOLDER: client-specific legal review required - do not publish as final legal advice]
      </p>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-medium">Acceptance of terms</h2>
        <p className="mt-3 text-muted-foreground">
          [PLACEHOLDER: client-specific legal review required - do not publish as final legal advice]
        </p>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-medium">Use of the site</h2>
        <p className="mt-3 text-muted-foreground">
          [PLACEHOLDER: client-specific legal review required - do not publish as final legal advice]
        </p>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-medium">Payments and pricing</h2>
        <p className="mt-3 text-muted-foreground">
          [PLACEHOLDER: client-specific legal review required - do not publish as final legal advice]
        </p>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-medium">Liability</h2>
        <p className="mt-3 text-muted-foreground">
          [PLACEHOLDER: client-specific legal review required - do not publish as final legal advice]
        </p>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-medium">Termination</h2>
        <p className="mt-3 text-muted-foreground">
          [PLACEHOLDER: client-specific legal review required - do not publish as final legal advice]
        </p>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-medium">Governing law</h2>
        <p className="mt-3 text-muted-foreground">
          [PLACEHOLDER: client-specific legal review required - do not publish as final legal advice]
        </p>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-medium">Contact</h2>
        <p className="mt-3 text-muted-foreground">
          [PLACEHOLDER: client-specific legal review required - do not publish as final legal advice]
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
