import { Settings } from "lucide-react";
import { currentAdminUsername } from "@/lib/auth";
import { getStoreSettings } from "@/lib/db";
import StoreSettingsForm from "@/components/admin/StoreSettingsForm";

export default async function AdminSettingsPage() {
  const [settings, username] = await Promise.all([getStoreSettings(), currentAdminUsername()]);

  return (
    <div className="space-y-8">
      <header className="flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-full border border-gold/50 text-gold">
          <Settings className="size-5" strokeWidth={1.5} aria-hidden />
        </span>
        <div>
          <h1 className="font-serif text-3xl font-semibold text-palm-deep sm:text-4xl">Store Settings</h1>
          <p className="mt-1 text-sm text-mist">
            The details below are the store information shown on the website. Changes are published immediately.
          </p>
        </div>
      </header>

      <StoreSettingsForm settings={settings} username={username} />
    </div>
  );
}
