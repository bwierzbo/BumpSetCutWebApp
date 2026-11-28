import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/lib/content";

// One variable family; the width axis gives condensed display type and normal body type.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: "BumpSetCut - AI-Powered Volleyball Rally Detection",
  description:
    "Automatically detect, extract, and share volleyball rallies from your videos. BumpSetCut uses AI to find the action so you can focus on the game.",
  keywords: [
    "volleyball",
    "rally detection",
    "AI",
    "video analysis",
    "highlight creator",
    "volleyball app",
  ],
  openGraph: {
    title: "BumpSetCut - AI-Powered Volleyball Rally Detection",
    description:
      "Automatically detect, extract, and share volleyball rallies from your videos. BumpSetCut uses AI to find the action so you can focus on the game.",
    siteName: "BumpSetCut",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BumpSetCut - AI-Powered Volleyball Rally Detection",
    description:
      "Automatically detect, extract, and share volleyball rallies from your videos. BumpSetCut uses AI to find the action so you can focus on the game.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${archivo.variable} antialiased`}>{children}</body>
    </html>
  );
}
