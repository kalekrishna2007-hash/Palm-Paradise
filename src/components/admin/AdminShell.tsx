"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, CalendarDays, Inbox, Landmark, Star, Settings, ExternalLink, LogOut, Menu, X, Palmtree,
} from "lucide-react";
import { SITE } from "@/lib/site";

const NAV = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard, exact: true },
  { href: "/admin/requests", label: "Booking Requests", Icon: Inbox },
  { href: "/admin/calendar", label: "Bookings Calendar", Icon: CalendarDays },
  { href: "/admin/reviews", label: "Guest Reviews", Icon: Star },
  { href: "/admin/banquets", label: "Banquet Halls", Icon: Landmark },
  { href: "/admin/settings", label: "Store Settings", Icon: Settings },
];

export default function AdminShell({
  children,
  storeName,
}: {
  children: React.ReactNode;
  storeName: string;
}) {
  // Same two-tone treatment as the public header, driven by the store name.
  const brand = storeName.trim().split(/\s+/);
  const brandRest = brand.slice(1).join(" ");
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 border-b border-ivory/10 px-6 py-6">
        <span className="grid size-9 place-items-center rounded-full border border-gold/60 text-gold">
          <Palmtree className="size-4" strokeWidth={1.5} aria-hidden />
        </span>
        <div className="leading-none">
          <p className="font-serif text-[15px] font-semibold tracking-[0.06em] text-ivory">
            {brand[0]}{" "}
            <span className="italic text-gold">{brandRest}</span>
          </p>
          <p className="mt-1 text-[8.5px] font-medium uppercase tracking-[0.4em] text-ivory/50">Admin</p>
        </div>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-1 px-4 py-6">
        {NAV.map(({ href, label, Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-[3px] px-4 py-3 text-[13px] font-medium transition-all duration-200 ${
                active
                  ? "bg-gold/15 text-gold-light shadow-[inset_2px_0_0_0_var(--color-gold)]"
                  : "text-ivory/65 hover:bg-ivory/5 hover:text-ivory"
              }`}
            >
              <Icon className="size-[17px]" strokeWidth={1.5} aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-ivory/10 px-4 py-5">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-[3px] px-4 py-3 text-[13px] font-medium text-ivory/65 transition-colors hover:bg-ivory/5 hover:text-ivory"
        >
          <ExternalLink className="size-[17px]" strokeWidth={1.5} aria-hidden />
          View Website
        </Link>
        <button
          type="button"
          onClick={logout}
          className="flex w-full cursor-pointer items-center gap-3 rounded-[3px] px-4 py-3 text-[13px] font-medium text-red-300/80 transition-colors hover:bg-red-500/10 hover:text-red-200"
        >
          <LogOut className="size-[17px]" strokeWidth={1.5} aria-hidden />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream/40">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-palm-deep lg:block">{sidebar}</aside>

      {/* Mobile top bar + drawer */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-sand/70 bg-ivory/95 px-5 backdrop-blur lg:hidden">
        <span className="font-serif text-lg font-semibold tracking-[0.05em] text-palm-deep">
          {brand[0]}{" "}
          <span className="italic text-gold">{brandRest}</span>
          <span className="ml-2 text-[9px] uppercase tracking-[0.35em] text-mist">Admin</span>
        </span>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="admin-mobile-nav"
          aria-label={open ? "Close admin menu" : "Open admin menu"}
          className="grid size-10 cursor-pointer place-items-center rounded-[3px] border border-palm/20 text-palm"
        >
          {open ? <X className="size-5" strokeWidth={1.5} /> : <Menu className="size-5" strokeWidth={1.5} />}
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-palm-deep/60 backdrop-blur-sm" onClick={() => setOpen(false)} aria-hidden />
          <div id="admin-mobile-nav" className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-palm-deep shadow-2xl animate-fade-in">
            {sidebar}
          </div>
        </div>
      )}

      {/* Content */}
      <main className="px-5 pb-16 pt-24 sm:px-8 lg:ml-64 lg:px-10 lg:pt-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}