import { Inter } from "next/font/google";
import type { Metadata } from "next";
import "./globals.css";
import { getSiteUrl, SITE_NAME } from "@/lib/site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "Electronic Point | Tecnología Premium",
    template: "%s | Electronic Point",
  },
  description:
    "iPhones usados, accesorios Apple y tecnología premium en Palermo, Buenos Aires.",
  metadataBase: new URL(getSiteUrl()),
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    siteName: SITE_NAME,
    locale: "es_AR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${inter.variable} h-full dark`} suppressHydrationWarning>
      <body className="min-h-full bg-ep-bg text-ep-text">{children}</body>
    </html>
  );
}
