"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Phone } from "lucide-react";
import Logo from "./Logo";
import Button from "./Button";
import { NAV_LINKS } from "@/lib/site";

export default function Navbar({ phone, name }: { phone: string; name: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Close the menu on navigation
  useEffect(() => setOpen(false), [pathname]);

  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        solid ? "border-b border-sand/70 bg-ivory/95 shadow-[0_8px_30px_rgba(13,31,24,0.08)] backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <nav aria-label="Main navigation" className="container-x flex h-[76px] items-center justify-between">
        <Logo variant={solid ? "dark" : "light"} name={name} />

        {/* Desktop links */}
        <div className="hidden items-center gap-9 lg:flex">
          <ul className="flex items-center gap-8">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`relative py-2 text-[12.5px] font-medium uppercase tracking-[0.18em] transition-colors duration-300 after:absolute after:-bottom-0.5 after:left-0 after:h-px after:bg-gold after:transition-all after:duration-300 ${
                      active ? "text-gold after:w-full" : solid ? "text-ink/80 hover:text-palm after:w-0 hover:after:w-full" : "text-ivory/85 hover:text-ivory after:w-0 hover:after:w-full"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Button href="/book" variant="gold" size="sm" withArrow>
            Book a Banquet
          </Button>
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-3 lg:hidden">
          {/* Hidden on very narrow screens (≤360px) — still reachable via the menu */}
          <span className="hidden min-[380px]:block">
            <Button href="/book" variant="gold" size="sm">
              Book a Banquet
            </Button>
          </span>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className={`grid size-11 cursor-pointer place-items-center rounded-sm border transition-colors duration-300 ${
              solid ? "border-palm/20 text-palm hover:bg-palm/5" : "border-ivory/30 text-ivory hover:bg-ivory/10"
            }`}
          >
            {open ? <X className="size-5" strokeWidth={1.5} /> : <Menu className="size-5" strokeWidth={1.5} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        aria-hidden={!open}
        className={`overflow-hidden bg-palm-deep transition-[max-height,opacity,visibility] duration-500 ease-out lg:hidden ${
          open ? "max-h-[calc(100vh-76px)] opacity-100" : "invisible max-h-0 opacity-0"
        }`}
      >
        <div className="container-x flex flex-col gap-1 py-8">
          <ul className="flex flex-col">
            {NAV_LINKS.map((link, i) => {
              const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <li key={link.href} style={{ transitionDelay: `${i * 40}ms` }} className={open ? "animate-fade-up" : ""}>
                  <Link
                    href={link.href}
                    className={`flex items-center justify-between border-b border-ivory/10 py-4 font-serif text-2xl transition-colors ${
                      active ? "text-gold" : "text-ivory hover:text-gold-light"
                    }`}
                  >
                    {link.label}
                    <span className="text-xs tracking-[0.3em] text-ivory/30">{String(i + 1).padStart(2, "0")}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-8 flex flex-col gap-3">
            <Button href="/book" variant="gold" size="lg" withArrow className="w-full">
              Book a Banquet
            </Button>
            <a
              href={`tel:${phone.replace(/\s/g, "")}`}
              className="mt-1 flex items-center justify-center gap-2 py-3 text-[12px] uppercase tracking-[0.2em] text-ivory/70 hover:text-gold-light"
            >
              <Phone className="size-4" strokeWidth={1.5} aria-hidden />
              {phone}
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}