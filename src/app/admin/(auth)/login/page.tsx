import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import LoginForm from "@/components/admin/LoginForm";
import { LOGO } from "@/lib/images";
import { getStoreSettings } from "@/lib/db";

export const metadata: Metadata = {
  title: "Staff Login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const settings = await getStoreSettings();

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-palm-deep px-5 py-16">
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 55% 45% at 50% 0%, #b08d4f 0%, transparent 65%), radial-gradient(ellipse 50% 60% at 15% 100%, #1c3a2e 0%, transparent 60%)",
        }}
        aria-hidden
      />
      <div className="relative w-full max-w-md">
        <div className="rounded-[4px] border border-ivory/10 bg-ivory/95 p-8 shadow-2xl sm:p-10">
          <div className="flex flex-col items-center text-center">
            <img
              src={LOGO}
              alt={settings.name}
              className="h-11 w-auto object-contain"
              width={1000}
              height={336}
            />
            <p className="mt-4 text-[11px] uppercase tracking-[0.3em] text-mist">Staff Dashboard</p>
          </div>
          <div className="mt-8">
            <LoginForm />
          </div>
        </div>
        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[11.5px] uppercase tracking-[0.2em] text-ivory/60 transition-colors hover:text-gold-light"
          >
            <ArrowLeft className="size-3.5" strokeWidth={1.5} aria-hidden />
            Back to Website
          </Link>
        </div>
      </div>
    </main>
  );
}