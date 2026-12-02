import { requireAdminPage } from "@/lib/auth";
import { getStoreSettings } from "@/lib/db";
import AdminShell from "@/components/admin/AdminShell";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  const settings = await getStoreSettings();
  return <AdminShell storeName={settings.name}>{children}</AdminShell>;
}