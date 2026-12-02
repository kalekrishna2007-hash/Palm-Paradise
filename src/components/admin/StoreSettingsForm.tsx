"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, KeyRound, Loader2, Save, Store } from "lucide-react";
import type { StoreSettings } from "@/lib/types";

type Status = { kind: "idle" | "saving" | "saved" | "error"; message?: string };

function Feedback({ status }: { status: Status }) {
  if (status.kind === "error") {
    return (
      <p role="alert" className="rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
        {status.message}
      </p>
    );
  }
  if (status.kind === "saved") {
    return (
      <p role="status" className="flex items-center gap-2 rounded-[3px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        <CheckCircle2 className="size-4" strokeWidth={1.75} aria-hidden />
        {status.message ?? "Saved."}
      </p>
    );
  }
  return null;
}

function SubmitButton({ status, label, busyLabel }: { status: Status; label: string; busyLabel: string }) {
  const busy = status.kind === "saving";
  return (
    <button
      type="submit"
      disabled={busy}
      className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-[2px] bg-palm px-8 py-4 text-[11.5px] font-semibold uppercase tracking-[0.2em] text-ivory shadow-sm transition-all duration-300 hover:bg-palm-dark disabled:cursor-not-allowed disabled:opacity-60"
    >
      {busy ? (
        <>
          <Loader2 className="size-4 animate-spin" aria-hidden />
          {busyLabel}
        </>
      ) : status.kind === "saved" ? (
        <>
          <CheckCircle2 className="size-4 text-gold-light" aria-hidden />
          Saved
        </>
      ) : (
        <>
          <Save className="size-4" strokeWidth={1.5} aria-hidden />
          {label}
        </>
      )}
    </button>
  );
}

const SOCIAL_FIELDS = [
  { key: "instagram", label: "Instagram" },
  { key: "facebook", label: "Facebook" },
  { key: "youtube", label: "YouTube" },
  { key: "twitter", label: "X / Twitter" },
] as const;

export default function StoreSettingsForm({
  settings,
  username: initialUsername,
}: {
  settings: StoreSettings;
  username: string;
}) {
  const router = useRouter();

  const [store, setStore] = useState<StoreSettings>(settings);
  const [storeStatus, setStoreStatus] = useState<Status>({ kind: "idle" });

  const [username, setUsername] = useState(initialUsername);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accessStatus, setAccessStatus] = useState<Status>({ kind: "idle" });

  const set = <K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) =>
    setStore((prev) => ({ ...prev, [key]: value }));
  const setSocial = (key: keyof StoreSettings["social"], value: string) =>
    setStore((prev) => ({ ...prev, social: { ...prev.social, [key]: value } }));

  const saveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setStoreStatus({ kind: "saving" });
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(store),
      });
      const data = (await res.json()) as { error?: string; settings?: StoreSettings };
      if (!res.ok) {
        setStoreStatus({ kind: "error", message: data.error ?? "Could not save the store details." });
        return;
      }
      if (data.settings) setStore(data.settings);
      setStoreStatus({ kind: "saved", message: "Store details updated on the website." });
      router.refresh();
      setTimeout(() => setStoreStatus({ kind: "idle" }), 3500);
    } catch {
      setStoreStatus({ kind: "error", message: "Network error — please try again." });
    }
  };

  const saveAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setAccessStatus({ kind: "saving" });
    try {
      const res = await fetch("/api/admin/settings/credentials", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_password: currentPassword,
          username,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setAccessStatus({ kind: "error", message: data.error ?? "Could not update the sign-in details." });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setAccessStatus({ kind: "saved", message: "Sign-in details updated. Use them next time you log in." });
      router.refresh();
      setTimeout(() => setAccessStatus({ kind: "idle" }), 5000);
    } catch {
      setAccessStatus({ kind: "error", message: "Network error — please try again." });
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
      {/* Store details */}
      <form onSubmit={saveStore} className="space-y-6 rounded-[4px] border border-sand bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3 border-b border-sand pb-5">
          <Store className="size-5 text-gold" strokeWidth={1.5} aria-hidden />
          <h2 className="font-serif text-xl font-semibold text-palm-deep">Store Information</h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="s-name" className="field-label">Store Name *</label>
            <input id="s-name" type="text" value={store.name} onChange={(e) => set("name", e.target.value)} className="field" />
          </div>
          <div>
            <label htmlFor="s-tagline" className="field-label">Tagline</label>
            <input id="s-tagline" type="text" value={store.tagline} onChange={(e) => set("tagline", e.target.value)} className="field" />
          </div>
        </div>

        <div>
          <label htmlFor="s-description" className="field-label">Short Description *</label>
          <textarea
            id="s-description"
            rows={3}
            value={store.description}
            onChange={(e) => set("description", e.target.value)}
            className="field resize-y"
          />
          <p className="mt-1.5 text-xs text-mist">
            Shown in the footer and in search-engine summaries, exactly as typed — if you rename the store,
            update the name inside this description too.
          </p>
        </div>

        <div>
          <label htmlFor="s-address" className="field-label">Address *</label>
          <textarea id="s-address" rows={2} value={store.address} onChange={(e) => set("address", e.target.value)} className="field resize-y" />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="s-phone" className="field-label">Phone *</label>
            <input id="s-phone" type="tel" value={store.phone} onChange={(e) => set("phone", e.target.value)} className="field" />
          </div>
          <div>
            <label htmlFor="s-whatsapp" className="field-label">WhatsApp Number</label>
            <input id="s-whatsapp" type="tel" value={store.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} className="field" />
            <p className="mt-1.5 text-xs text-mist">Leave empty to hide the WhatsApp button.</p>
          </div>
          <div>
            <label htmlFor="s-email" className="field-label">Email *</label>
            <input id="s-email" type="email" value={store.email} onChange={(e) => set("email", e.target.value)} className="field" />
          </div>
          <div>
            <label htmlFor="s-hours" className="field-label">Opening Hours</label>
            <input id="s-hours" type="text" value={store.hours} onChange={(e) => set("hours", e.target.value)} className="field" />
            <p className="mt-1.5 text-xs text-mist">e.g. “Open daily · 8:00 AM – 11:30 PM”.</p>
          </div>
        </div>

        <div>
          <label htmlFor="s-map" className="field-label">Map Embed Link</label>
          <input
            id="s-map"
            type="url"
            value={store.mapUrl}
            onChange={(e) => set("mapUrl", e.target.value)}
            placeholder="https://maps.google.com/maps?q=…&output=embed"
            className="field"
          />
          <p className="mt-1.5 text-xs text-mist">Must start with https://. Leave empty to hide the map.</p>
        </div>

        <div className="border-t border-sand pt-5">
          <p className="field-label">Social Links</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {SOCIAL_FIELDS.map(({ key, label }) => (
              <div key={key}>
                <label htmlFor={`s-${key}`} className="text-xs text-mist">{label}</label>
                <input
                  id={`s-${key}`}
                  type="url"
                  value={store.social[key]}
                  onChange={(e) => setSocial(key, e.target.value)}
                  placeholder="https://…"
                  className="field mt-1 !py-2.5"
                />
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-mist">Empty links are hidden from the footer.</p>
        </div>

        <Feedback status={storeStatus} />
        <SubmitButton status={storeStatus} label="Save Store Details" busyLabel="Saving…" />
      </form>

      {/* Admin access */}
      <form onSubmit={saveAccess} className="space-y-5 self-start rounded-[4px] border border-sand bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3 border-b border-sand pb-5">
          <KeyRound className="size-5 text-gold" strokeWidth={1.5} aria-hidden />
          <h2 className="font-serif text-xl font-semibold text-palm-deep">Admin Access</h2>
        </div>
        <p className="text-[13px] leading-relaxed text-mist">
          Change the username and password used to sign in to this dashboard. The password is stored
          as a salted hash — it is never saved in readable form.
        </p>

        <div>
          <label htmlFor="a-current" className="field-label">Current Password *</label>
          <input
            id="a-current"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="field"
          />
          <p className="mt-1.5 text-xs text-mist">Required to confirm any change to the sign-in details.</p>
        </div>

        <div>
          <label htmlFor="a-username" className="field-label">Username *</label>
          <input
            id="a-username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="field"
          />
        </div>

        <div>
          <label htmlFor="a-new" className="field-label">New Password *</label>
          <input
            id="a-new"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="field"
          />
          <p className="mt-1.5 text-xs text-mist">At least 8 characters.</p>
        </div>

        <div>
          <label htmlFor="a-confirm" className="field-label">Confirm New Password *</label>
          <input
            id="a-confirm"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="field"
          />
        </div>

        <Feedback status={accessStatus} />
        <SubmitButton status={accessStatus} label="Update Sign-In" busyLabel="Updating…" />
      </form>
    </div>
  );
}
