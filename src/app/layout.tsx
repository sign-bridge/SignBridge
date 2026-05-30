import type { Metadata, Viewport } from "next";
import { Fraunces, DM_Sans } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SignBridge — Learn & Communicate in Sign Language",
  description:
    "An educational bridge between deaf and hearing communities. Type to watch ASL skeleton signing, or sign words on camera to generate text.",
  keywords: ["sign language", "ASL", "education", "deaf", "accessibility", "communication"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fafaf9",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable}`}>
      <body className="min-h-screen bg-brand-paper font-sans text-brand-ink antialiased">
        {children}
      </body>
    </html>
  );
}
