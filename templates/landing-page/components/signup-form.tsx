"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { home } from "@/lib/site-data";

type Status = "idle" | "loading" | "success" | "error";

// TODO(client project): replace this stub with a real call to a Route Handler
// (for example POST /api/lead) that validates the email on the server and
// stores it. Throw on failure so the error state below is shown. Until it is
// wired, nothing is saved.
async function submitLead(email: string): Promise<void> {
  void email;
  await new Promise((resolve) => setTimeout(resolve, 600));
}

export function SignupForm() {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    if (!email || !data.get("consent")) return;

    setStatus("loading");
    try {
      await submitLead(email);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form id="signup" onSubmit={onSubmit} className="mt-8 max-w-md scroll-mt-8">
      <label htmlFor="signup-email" className="mb-2 block text-sm font-medium">
        Email address
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={status === "loading"}
          placeholder="you@example.com"
          aria-describedby="signup-status"
          className="h-12 flex-1 rounded-md border border-border bg-background px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
        />
        <Button size="lg" type="submit" disabled={status === "loading"}>
          {status === "loading" ? "Sending..." : home.cta}
        </Button>
      </div>
      <div className="mt-4 flex items-start gap-3">
        <input
          id="signup-consent"
          name="consent"
          type="checkbox"
          required
          disabled={status === "loading"}
          className="mt-1 h-4 w-4 shrink-0 accent-primary"
        />
        <label htmlFor="signup-consent" className="text-sm text-muted-foreground">
          I agree to the{" "}
          <Link href="/privacy" className="underline underline-offset-4">
            privacy policy
          </Link>
          . [PLACEHOLDER: consent wording, confirmed by client]
        </label>
      </div>
      <p id="signup-status" role="status" aria-live="polite" className="mt-3 min-h-5 text-sm">
        {status === "success" && (
          <span className="text-foreground">
            [PLACEHOLDER: success message] Demo only: this form is not connected, nothing was saved.
          </span>
        )}
        {status === "error" && (
          <span role="alert" className="text-red-700">
            Something went wrong. Please try again.
          </span>
        )}
      </p>
    </form>
  );
}
