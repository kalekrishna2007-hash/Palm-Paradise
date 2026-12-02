import Reveal from "./Reveal";
import Button from "./Button";
import { getStoreSettings } from "@/lib/db";

export default async function CtaBand({
  title = "Begin Planning Your Celebration",
  text = "Tell us about your date, your guests and your vision — our events team will take care of the rest.",
  primaryHref = "/book",
  primaryLabel = "Book a Banquet",
  secondaryHref = "/contact",
  secondaryLabel = "Contact Us",
}: {
  title?: string;
  text?: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  const settings = await getStoreSettings();

  return (
    <section className="relative overflow-hidden bg-palm-deep">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 60% 80% at 20% 10%, #b08d4f 0%, transparent 60%), radial-gradient(ellipse 50% 70% at 85% 90%, #1c3a2e 0%, transparent 60%)",
        }}
        aria-hidden
      />
      <div className="container-x relative py-20 text-center sm:py-24">
        <Reveal>
          <p className="eyebrow mb-4">{settings.name}</p>
          <h2 className="display-light mx-auto max-w-2xl">{title}</h2>
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-ivory/70 sm:text-base">{text}</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button href={primaryHref} variant="gold" size="lg" withArrow>
              {primaryLabel}
            </Button>
            <Button href={secondaryHref} variant="outline-light" size="lg">
              {secondaryLabel}
            </Button>
          </div>
          <p className="mt-8 text-xs uppercase tracking-[0.25em] text-ivory/40">
            {settings.phone} · {settings.email}
          </p>
        </Reveal>
      </div>
    </section>
  );
}