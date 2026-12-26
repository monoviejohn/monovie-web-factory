"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

// Opt-in cookie consent. Mounted by app/layout.tsx ONLY when
// NEXT_PUBLIC_COOKIE_BANNER=true (required where contract Addendum B, EU, applies).
//
// - Nothing non-essential may load before the visitor accepts: wrap analytics
//   and other optional scripts in <ConsentGate>.
// - Accept and Reject are the same button style and size, side by side.
// - The choice is stored in localStorage and can be changed any time through
//   the footer "Cookie settings" link (<CookieSettingsButton />).
export type CookieConsent = "accepted" | "rejected";

const STORAGE_KEY = "cookie-consent";
const OPEN_EVENT = "cookie-settings:open";
const CHANGE_EVENT = "cookie-consent:change";

export function readCookieConsent(): CookieConsent | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "accepted" || value === "rejected" ? value : null;
  } catch {
    return null;
  }
}

function writeCookieConsent(value: CookieConsent) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Storage blocked: the choice applies to this page view only.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function CookieBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(readCookieConsent() === null);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  const choose = useCallback((value: CookieConsent) => {
    writeCookieConsent(value);
    setOpen(false);
  }, []);

  if (!open) return null;

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background p-4 shadow-lg"
    >
      <div className="container flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p className="max-w-2xl text-sm">
          [PLACEHOLDER: describe the optional cookies or analytics used, confirmed by client]{" "}
          <Link href="/privacy" className="underline underline-offset-4">
            Privacy policy
          </Link>
        </p>
        <div className="flex gap-3">
          <Button type="button" onClick={() => choose("rejected")}>
            Reject
          </Button>
          <Button type="button" onClick={() => choose("accepted")}>
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
}

// Footer link that reopens the banner so the choice can be changed.
export function CookieSettingsButton() {
  return (
    <button
      type="button"
      className="underline underline-offset-4 hover:text-foreground"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
    >
      Cookie settings
    </button>
  );
}

// Renders children (for example an analytics <Script>) only after the visitor
// has accepted. When the banner is not enabled, children render normally.
export function ConsentGate({ children }: { children: ReactNode }) {
  const required = process.env.NEXT_PUBLIC_COOKIE_BANNER === "true";
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    const sync = () => setAccepted(readCookieConsent() === "accepted");
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    return () => window.removeEventListener(CHANGE_EVENT, sync);
  }, []);

  return required && !accepted ? null : <>{children}</>;
}
