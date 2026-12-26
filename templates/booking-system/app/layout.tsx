import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Sora, Inter } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const display = Sora({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-display"
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body"
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Booking Starter — Monovie Web Factory",
  description: "Appointment and service-booking starter with a working availability model."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
