import type { Metadata } from "next";
import { Nunito_Sans, Playfair_Display } from "next/font/google";
import { Suspense } from "react";
import { CartLink, CartLinkFallback } from "@/components/cart-link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const bodyFont = Nunito_Sans({
  variable: "--font-body",
  subsets: ["latin", "latin-ext"],
});

const headingFont = Playfair_Display({
  variable: "--font-heading",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  openGraph: {
    siteName: "Sweet Crumbs Bakery",
    locale: "en_IN",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  title: "Sweet Crumbs Bakery",
  description: "Fresh cakes, breads, cookies and pastries, baked in Pune.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`${bodyFont.variable} ${headingFont.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SiteHeader
          cartLink={
            <Suspense fallback={<CartLinkFallback />}>
              <CartLink />
            </Suspense>
          }
        />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
