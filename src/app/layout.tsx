import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "PantryPal - Mindful Freshness, Zero Waste",
  description: "Transform your kitchen into an eco-friendly sanctuary. Track your inventory in real-time, reduce food waste, and discover AI-powered recipes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`scroll-smooth h-full antialiased ${inter.variable}`}>
      <head>
        <link rel="stylesheet" as="font" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full flex flex-col bg-surface text-on-surface">{children}</body>
    </html>
  );
}