import type { MetadataRoute } from "next";
import { listActiveBanquets } from "@/lib/db";
import { SITE_URL } from "@/lib/seo";

// Built on each request so a renamed hall or a new page appears without a
// redeploy. The page list is tiny and reads one cached settings row.
export const dynamic = "force-dynamic";

const STATIC_PAGES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/banquets", priority: 0.9 },
  { path: "/contact", priority: 0.8 },
  { path: "/book", priority: 0.7 },
  { path: "/about", priority: 0.7 },
  { path: "/gallery", priority: 0.6 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = STATIC_PAGES.map((p) => ({
    url: `${SITE_URL}${p.path === "/" ? "" : p.path}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: p.priority,
  }));

  try {
    const banquets = await listActiveBanquets();
    for (const b of banquets) {
      entries.push({
        url: `${SITE_URL}/banquets/${b.slug}`,
        lastModified: new Date(b.updated_at),
        changeFrequency: "monthly",
        priority: 0.8,
      });
    }
  } catch {
    // Keep the static pages even if the database is unreachable.
  }

  return entries;
}
