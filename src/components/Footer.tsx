import Link from "next/link";
import { MapPin, Phone, Mail, Instagram, Facebook, Youtube, Twitter, Palmtree } from "lucide-react";
import { NAV_LINKS } from "@/lib/site";
import { getStoreSettings, listActiveBanquets } from "@/lib/db";

const SOCIAL_ICONS = [
  { key: "instagram", label: "Instagram", Icon: Instagram },
  { key: "facebook", label: "Facebook", Icon: Facebook },
  { key: "youtube", label: "YouTube", Icon: Youtube },
  { key: "twitter", label: "Twitter", Icon: Twitter },
] as const;

export default async function Footer() {
  const [banquets, settings] = await Promise.all([listActiveBanquets(), getStoreSettings()]);
  const socials = SOCIAL_ICONS.filter((s) => settings.social[s.key]);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-palm-deep text-ivory/70">
      <div className="container-x grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:py-20">
        {/* Brand */}
        <div>
          <div className="inline-flex rounded-[3px] bg-ivory/95 px-3 py-2.5">
            <img
              src="/images/logo.png"
              alt={`${settings.name} logo`}
              className="h-9 w-auto object-contain"
              width={1000}
              height={336}
            />
          </div>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-ivory/60">
            {settings.description}
          </p>
          <div className="mt-6 flex gap-3">
            {socials.length === 0 ? (
              <p className="text-xs uppercase tracking-[0.2em] text-ivory/35">Social links coming soon</p>
            ) : (
              socials.map(({ key, label, Icon }) => {
                const url = settings.social[key];
                return (
                  <a
                    key={key}
                    href={url}
                    aria-label={label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="grid size-10 place-items-center rounded-full border border-ivory/15 text-ivory/70 transition-all duration-300 hover:border-gold hover:text-gold"
                  >
                    <Icon className="size-4" strokeWidth={1.5} aria-hidden />
                  </a>
                );
              })
            )}
          </div>
        </div>

        {/* Quick links */}
        <nav aria-label="Footer quick links">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">Quick Links</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors duration-300 hover:text-gold-light">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/book" className="transition-colors duration-300 hover:text-gold-light">
                Book a Banquet
              </Link>
            </li>
          </ul>
        </nav>

        {/* Banquets */}
        <nav aria-label="Footer banquet links">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">Banquets</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {banquets.map((b) => (
              <li key={b.id}>
                <Link href={`/banquets/${b.slug}`} className="transition-colors duration-300 hover:text-gold-light">
                  {b.name}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs leading-relaxed text-ivory/40">
            Elegant spaces for weddings, receptions and private celebrations.
          </p>
        </nav>

        {/* Contact */}
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">Contact</h3>
          <ul className="mt-5 space-y-4 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold/70" strokeWidth={1.5} aria-hidden />
              <span>{settings.address}</span>
            </li>
            <li>
              <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="flex gap-3 transition-colors hover:text-gold-light">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold/70" strokeWidth={1.5} aria-hidden />
                {settings.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${settings.email}`} className="flex gap-3 transition-colors hover:text-gold-light">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold/70" strokeWidth={1.5} aria-hidden />
                {settings.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-ivory/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-ivory/45 sm:flex-row">
          <p>© {year} {settings.name}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/legal#privacy" className="transition-colors hover:text-gold-light">Privacy Policy</Link>
            <Link href="/legal#terms" className="transition-colors hover:text-gold-light">Terms of Service</Link>
            <Link href="/admin" className="transition-colors hover:text-gold-light">Staff Login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}