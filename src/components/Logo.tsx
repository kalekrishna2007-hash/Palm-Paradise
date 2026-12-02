import Link from "next/link";
import { SITE } from "@/lib/site";
import { LOGO } from "@/lib/images";

/**
 * The client's real logo is a horizontal lockup (palm-tree emblem +
 * "Palm Paradise" wordmark, ~3:1), so it is rendered wide — height
 * fixed, width auto — never inside a square/circle badge.
 *
 * Over the hero (variant="light") it sits on a small ivory chip so the
 * logo's green/red artwork keeps full contrast on any dark photo.
 * On solid ivory backgrounds (variant="dark") it sits directly on the bar.
 */
export default function Logo({
  variant = "light",
  href = "/",
  name = SITE.name,
}: {
  variant?: "light" | "dark";
  href?: string;
  /** Store name from Admin → Store Settings, so the accessible name follows it. */
  name?: string;
}) {
  const light = variant === "light";
  return (
    <Link
      href={href}
      aria-label={`${name} — home`}
      className={
        light
          ? "inline-flex rounded-[3px] bg-ivory/95 px-3 py-2 shadow-[0_2px_12px_rgba(13,31,24,0.18)] transition-opacity duration-300 hover:opacity-90"
          : "inline-flex px-1 py-1.5 transition-opacity duration-300 hover:opacity-80"
      }
    >
      <img
        src={LOGO}
        alt={name}
        className="h-8 w-auto object-contain"
        width={1000}
        height={336}
      />
    </Link>
  );
}
