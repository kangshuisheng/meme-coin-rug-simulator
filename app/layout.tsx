import type React from "react";
import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "@/components/ui/toaster";
import { Suspense } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "韭菜模拟器 - Meme Coin Rug Simulator 🎮",
  description:
    "8-bit crypto rug pull simulator - Get rugged, share the pain, unlock achievements! #MemeRugSim #CryptoTherapy",
  openGraph: {
    title: "韭菜模拟器 - Meme Coin Rug Simulator",
    description:
      "I just got rugged in the most epic way! Can you survive longer? 🎮💸",
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "韭菜模拟器 - Meme Coin Rug Simulator",
    description: "I just got rugged! Join the pain 🎮💸",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="overflow-x-hidden">
      <body
        className={`font-mono ${GeistMono.variable} antialiased overflow-x-hidden`}
      >
        <Suspense fallback={<div>Loading...</div>}>
          <div className="scanline-effect min-h-screen">{children}</div>
        </Suspense>
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
