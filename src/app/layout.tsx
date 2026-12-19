import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { getStoreSettings } from "@/lib/db";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  // Details edited in Admin → Store Settings drive the title, description and
  // social preview, so a rename reaches search results too.
  const settings = await getStoreSettings();
  const ogTitle = `${settings.name} | Pure Veg Restaurant, Hotel & Banquet Hall in Kopargaon`;
  // Set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION in Vercel to the "HTML tag" code
  // from Google Search Console; the tag is then rendered on every page.
  const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL || "https://palmandparadise.example.com"
    ),
    title: {
      default: ogTitle,
      template: `%s | ${settings.name}`,
    },
    description: settings.description,
    keywords: [
      settings.name,
      `${settings.name} Kopargaon`,
      "hotel in Kopargaon",
      "restaurant in Kopargaon",
      "best restaurant in Kopargaon",
      "pure veg restaurant Kopargaon",
      "vegetarian restaurant Kopargaon",
      "banquet hall in Kopargaon",
      "wedding venue Kopargaon",
      "function hall Kopargaon",
      "no ajinomoto restaurant",
      "no artificial colours restaurant",
      "rooms in Kopargaon",
    ],
    openGraph: {
      type: "website",
      siteName: settings.name,
      locale: "en_IN",
      title: ogTitle,
      description: settings.tagline,
      images: [
        {
          url: "/images/pp-entrance-fountain.jpg",
          width: 1436,
          height: 1096,
          alt: `${settings.name} hotel and banquet venue`,
        },
      ],
    },
    icons: [{ rel: "icon", url: "/favicon.svg", type: "image/svg+xml" }],
    robots: { index: true, follow: true },
    verification: googleVerification ? { google: googleVerification } : undefined,
  };
}

export const viewport: Viewport = {
  themeColor: "#1c3a2e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}