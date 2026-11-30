import type { Metadata, Viewport } from "next";
import "@fontsource-variable/geist";
import "@fontsource-variable/inter";
import "@/components/arc/foundation.css";
import "./globals.css";

const description = "Do push-ups in front of your phone camera. Pushup Arena counts every clean rep on-device, checks your form live, and ranks you on daily, weekly and all-time boards.";

export const metadata: Metadata = {
  title: { default: "Pushup Arena | Camera-counted push-ups", template: "%s | Pushup Arena" },
  description,
  openGraph: { title: "Pushup Arena", description: "Camera-counted push-ups with live form checks and leaderboards.", locale: "en_US", type: "website" },
};
export const viewport: Viewport = { themeColor: "#f8f7f5", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
