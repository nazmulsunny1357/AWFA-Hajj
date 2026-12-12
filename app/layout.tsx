import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { Hind_Siliguri, Noto_Serif_Bengali } from "next/font/google";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const serifBengali = Noto_Serif_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["500", "600", "700"],
  variable: "--font-noto-serif-bengali",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl("/")),
  title: {
    default: "আওফা হজ্জ কাফেলা | হজ্জ ও ওমরাহ সেবা",
    template: "%s | আওফা হজ্জ কাফেলা",
  },
  description:
    "আফতাবনগর, ঢাকাভিত্তিক আওফা হজ কাফেলার হজ ও উমরাহ যাত্রা-সংক্রান্ত তথ্য।",
};

export const viewport: Viewport = {
  themeColor: "#0B3D2E",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

  return (
    <html
      lang="bn"
      className={`${serifBengali.variable} ${hindSiliguri.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        {children}
        {plausibleDomain ? (
          <Script
            src="https://plausible.io/js/script.js"
            data-domain={plausibleDomain}
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}
