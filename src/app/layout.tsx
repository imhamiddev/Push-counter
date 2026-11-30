import type { Metadata } from "next";
import { Geist, Inter, Vazirmatn } from "next/font/google";
import "@/components/arc/foundation.css";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const fa = Vazirmatn({ subsets: ["arabic", "latin"], variable: "--font-fa" });

export const metadata: Metadata = { title: "پوش‌آپ آرنا", description: "رقابت پوش‌آپ با شمارش خودکار با دوربین" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={`${geist.variable} ${inter.variable} ${fa.variable}`}>
      <body>{children}</body>
    </html>
  );
}
