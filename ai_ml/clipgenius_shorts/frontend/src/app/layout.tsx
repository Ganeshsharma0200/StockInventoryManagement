import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Providers from "@/components/Providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ClipGenius — AI Video Shorts Generator",
  description:
    "Transform your long-form videos into viral short-form content with AI-powered viral moment detection, face tracking, and auto captions.",
  keywords: [
    "AI video editor",
    "shorts generator",
    "video clipping",
    "YouTube Shorts",
    "TikTok",
    "Instagram Reels",
    "viral content",
  ],
  openGraph: {
    title: "ClipGenius — AI Video Shorts Generator",
    description:
      "Transform your long-form videos into viral short-form content with AI.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

