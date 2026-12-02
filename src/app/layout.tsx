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
  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL || "https://palmandparadise.example.com"
    ),
    title: {
      default: `${settings.name} | Hotel & Banquet Venue`,
      template: `%s | ${settings.name}`,
    },
    description: settings.description,
    keywords: ["hotel", "banquet hall", "wedding venue", "event venue", settings.name],
    openGraph: {
      type: "website",
      siteName: settings.name,
      title: `${settings.name} | Hotel & Banquet Venue`,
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