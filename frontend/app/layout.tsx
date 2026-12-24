import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import localFont from "next/font/local";
import "./globals.css";

// condensed display face for big headings (Anton, SIL OFL)
const anton = localFont({ src: "./fonts/anton.woff2", variable: "--font-anton", weight: "400", display: "swap" });
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
export const metadata: Metadata = {
  metadataBase: new URL("https://vton-saas-zeta.vercel.app"),
  openGraph: { type: "website", siteName: "TryOn.ai", url: "/" },
  twitter: { card: "summary_large_image" },
  title: "TryOn.ai — AI Virtual Try-On for Fashion E-commerce",
  description: "AI-powered virtual try-on widget for fashion e-commerce. Let customers try before they buy.",
};
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${anton.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}