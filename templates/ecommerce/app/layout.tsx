import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { CartProvider } from "@/lib/cart-context";
import { CartButton } from "@/components/cart-button";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display"
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body"
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Storefront Starter — Monovie Web Factory",
  description: "A small-batch storefront starter with cart and checkout wiring points."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="font-sans">
        <CartProvider>
          <header className="border-b border-border">
            <div className="container flex items-center justify-between py-5">
              <Link href="/" className="font-display text-lg font-semibold">
                Shop Name
              </Link>
              <CartButton />
            </div>
          </header>
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
