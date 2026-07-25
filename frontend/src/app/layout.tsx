import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/lib/providers";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mentora — Trusted Mentorship Marketplace",
  description:
    "Connect with verified tutors, build your portfolio, and unlock career opportunities. Every tutor is vetted, so you learn with confidence.",
  keywords: [
    "mentorship",
    "tutoring",
    "verified tutors",
    "online learning",
    "career development",
  ],
  openGraph: {
    title: "Mentora — Trusted Mentorship Marketplace",
    description:
      "Connect with verified tutors, build your portfolio, and unlock career opportunities.",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
