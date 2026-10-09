import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans, Great_Vibes } from "next/font/google";
import { wedding } from "@/src/config/wedding";
import { MusicPlayer } from "@/src/components/wedding/MusicPlayer";
import "./globals.css";
const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});
const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const script = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script",
  display: "swap",
});
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title: `${wedding.bride.firstName} & ${wedding.groom.firstName} — A Celebration of Love`,
  description: `Join us for a beautiful beginning. ${wedding.location}. An intimate celebration with the people we love.`,
  referrer: "no-referrer",
  openGraph: {
    title: `${wedding.bride.firstName} & ${wedding.groom.firstName}`,
    description: "A lifetime of love. A day to remember.",
    type: "website",
    images: ["/opengraph-image"],
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${serif.variable} ${sans.variable} ${script.variable}`}
    >
      <body>
        {children}
        <MusicPlayer />
      </body>
    </html>
  );
}
