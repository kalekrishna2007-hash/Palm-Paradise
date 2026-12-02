import Link from "next/link";
import Button from "@/components/Button";
import { LOGO } from "@/lib/images";
import { getStoreSettings } from "@/lib/db";

export default async function NotFound() {
  // Falls back to the site defaults if the database cannot be reached, so the
  // 404 page never fails to render.
  const settings = await getStoreSettings();

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-palm-deep px-6 text-center">
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 55% 45% at 50% 0%, #b08d4f 0%, transparent 65%)",
        }}
        aria-hidden
      />
      <span className="inline-flex rounded-[4px] bg-ivory px-5 py-4 shadow-[0_10px_40px_rgba(0,0,0,0.35)]">
        <img
          src={LOGO}
          alt={`${settings.name} logo`}
          className="h-12 w-auto object-contain"
          width={1000}
          height={336}
        />
      </span>
      <p className="eyebrow mt-8 text-gold-light">404</p>
      <h1 className="mt-4 font-serif text-4xl font-semibold text-ivory sm:text-6xl">
        This Path Leads to Paradise… Elsewhere
      </h1>
      <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ivory/70">
        The page you are looking for doesn&apos;t exist. Let us guide you back to the celebration.
      </p>
      <div className="mt-9">
        <Button href="/" variant="gold" size="lg" withArrow>
          Back to Home
        </Button>
      </div>
      <p className="mt-10 text-xs uppercase tracking-[0.25em] text-ivory/40">
        {settings.name} · Hotel &amp; Banquet Venue
      </p>
    </main>
  );
}
