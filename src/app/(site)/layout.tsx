import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getStoreSettings } from "@/lib/db";

// The navbar, footer and page metadata read the store details saved in the
// admin, so the whole site segment must render per request. Without this the
// build would bake whatever was in the database at build time.
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getStoreSettings();

  return (
    <>
      <Navbar phone={settings.phone} name={settings.name} />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
