import type { Metadata } from "next";
import { Cinzel, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const cinzelDisplay = Cinzel({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "WITCH STORE — Merchandise",
  description:
    "Prototype aplikasi Point of Sale bertema Modern Dark Fantasy untuk penjulan merchandise traveler.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} ${cinzelDisplay.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#0b0a0e] text-[#f2ece1] selection:bg-[#d96b27]/30 selection:text-[#f2ece1]">
        {children}
      </body>
    </html>
  );
}
