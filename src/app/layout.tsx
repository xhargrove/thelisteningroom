import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { PageShell } from "@/components/page-shell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteDescription =
  "Nightlife music culture — mixes, video, and events. Dark room energy, sharp sound.";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://thelisteningroomatl.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "The Listening Xperience",
    template: "%s · The Listening Xperience",
  },
  description: siteDescription,
  icons: {
    icon: [
      { url: "/tlx-icon.png", type: "image/png", sizes: "512x512" },
      { url: "/tlx-favicon.ico", sizes: "48x48", type: "image/x-icon" },
    ],
    shortcut: "/tlx-favicon.ico",
    apple: "/tlx-apple-icon.png",
  },
  openGraph: {
    title: "The Listening Xperience",
    description: siteDescription,
    url: siteUrl,
    siteName: "The Listening Xperience",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/logo.png",
        width: 851,
        height: 315,
        alt: "The Listening Xperience",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "The Listening Xperience",
    description: siteDescription,
    images: ["/logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="icon" href="/tlx-icon.png" type="image/png" sizes="512x512" />
        <link rel="icon" href="/tlx-favicon.ico" sizes="48x48" type="image/x-icon" />
        <link rel="shortcut icon" href="/tlx-favicon.ico" />
        <link rel="apple-touch-icon" href="/tlx-apple-icon.png" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-night font-sans antialiased`}
      >
        <PageShell>{children}</PageShell>
      </body>
    </html>
  );
}
