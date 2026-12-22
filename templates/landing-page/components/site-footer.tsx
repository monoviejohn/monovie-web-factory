import Link from "next/link";
import { CookieSettingsButton } from "@/components/cookie-banner";
import { business } from "@/lib/site-data";

// Rendered by app/layout.tsx, so the privacy link appears on every page.
export function SiteFooter() {
  const cookieBanner = process.env.NEXT_PUBLIC_COOKIE_BANNER === "true";
  return (
    <footer className="border-t border-border">
      <div className="container flex flex-wrap items-center justify-between gap-4 py-8 text-sm text-muted-foreground">
        <p>&copy; {business.name}</p>
        <nav aria-label="Footer">
          <ul className="flex gap-6">
            <li>
              <Link href="/privacy" className="underline underline-offset-4 hover:text-foreground">
                Privacy policy
              </Link>
            </li>
            {cookieBanner && (
              <li>
                <CookieSettingsButton />
              </li>
            )}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
