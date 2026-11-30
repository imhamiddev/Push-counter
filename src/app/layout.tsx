import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@/components/arc/foundation.css";
import "./globals.css";

const dana = localFont({ src: "./fonts/DanaVF.woff2", variable: "--font-fa", weight: "100 900", display: "swap" });

export const metadata: Metadata = {
  title: "پوش‌آپ آرنا | شمارش هوشمند پوش‌آپ با دوربین",
  description: "پوش‌آپ بزن، دوربین می‌شمارد و فرم بدنت را لحظه‌ای بررسی می‌کند. رقابت روزانه و هفتگی، رایگان و بدون نصب.",
  openGraph: { title: "پوش‌آپ آرنا", description: "شمارش هوشمند پوش‌آپ با دوربین گوشی", locale: "fa_IR", type: "website" },
};
export const viewport: Viewport = { themeColor: "#0b0d10", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" data-theme="dark" className={dana.variable}>
      <body>{children}</body>
    </html>
  );
}
