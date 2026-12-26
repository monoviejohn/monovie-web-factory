import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Space_Grotesk, Inter } from "next/font/google";
import { CookieBanner } from "@/components/cookie-banner";
import { SiteFooter } from "@/components/site-footer";
import { siteUrl } from "@/lib/site";
import { business } from "@/lib/site-data";
import "./globals.css";

const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-display"
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body"
});

const title = `${business.name} | ${business.offer}`;
const description = business.summary;

// TODO(client project): add app/opengraph-image.png (1200x630) and app/icon.png /
// app/apple-icon.png so link previews and the favicon use the client's brand.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: {
    canonical: "/",
    types: { "text/markdown": "/index.md" }
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: business.name,
    title,
    description
  },
  twitter: {
    card: "summary_large_image",
    title,
    description
  }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="font-sans">
        {children}
        <SiteFooter />
        {process.env.NEXT_PUBLIC_COOKIE_BANNER === "true" && <CookieBanner />}
      </body>
    </html>
  );
}
