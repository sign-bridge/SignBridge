import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SignBridge — Bridging Worlds Through Sign Language",
  description:
    "Real-time bidirectional communication between deaf and hearing people. Type text to see sign language animations, or use your camera to translate signs into text.",
  keywords: ["sign language", "ASL", "deaf", "translation", "accessibility", "communication"],
  authors: [{ name: "SignBridge" }],
  openGraph: {
    title: "SignBridge — Bridging Worlds Through Sign Language",
    description: "Real-time bidirectional sign language communication platform",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0A0A0F",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen bg-brand-dark text-white overflow-x-hidden">
        <div className="scan-line" />
        {children}
      </body>
    </html>
  );
}
