import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

type Variant = "primary" | "gold" | "outline-light" | "outline-dark" | "ghost-dark";
type Size = "md" | "lg" | "sm";

const base =
  "group/btn inline-flex cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-[2px] text-[11.5px] font-semibold uppercase tracking-[0.2em] transition-all duration-300 select-none focus-visible:outline-2 focus-visible:outline-gold";

const variants: Record<Variant, string> = {
  primary: "bg-palm text-ivory hover:bg-palm-dark active:bg-palm-deep shadow-sm",
  gold: "bg-gold text-palm-deep hover:bg-gold-light shadow-sm",
  "outline-light": "border border-ivory/60 text-ivory hover:border-ivory hover:bg-ivory hover:text-palm-deep",
  "outline-dark": "border border-palm/35 text-palm hover:border-palm hover:bg-palm hover:text-ivory",
  "ghost-dark": "text-palm hover:text-gold underline-offset-4 hover:underline",
};

const sizes: Record<Size, string> = {
  sm: "px-4 py-2.5",
  md: "px-6 py-3.5",
  lg: "px-8 py-4",
};

export interface ButtonProps {
  variant?: Variant;
  size?: Size;
  href?: string;
  className?: string;
  children: ReactNode;
  withArrow?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  target?: string;
  rel?: string;
}

export default function Button({
  variant = "primary",
  size = "md",
  href,
  className = "",
  children,
  withArrow = false,
  type = "button",
  onClick,
  disabled,
  ariaLabel,
  target,
  rel,
}: ButtonProps) {
  const classes = `${base} ${variants[variant]} ${sizes[size]} ${className}`;
  const inner = (
    <>
      <span>{children}</span>
      {withArrow && (
        <ArrowRight
          className="size-3.5 transition-transform duration-300 group-hover/btn:translate-x-1"
          strokeWidth={1.75}
          aria-hidden
        />
      )}
    </>
  );
  if (href) {
    const external = href.startsWith("http");
    return (
      <Link
        href={href}
        className={classes}
        onClick={onClick}
        aria-label={ariaLabel}
        target={external ? target ?? "_blank" : target}
        rel={external ? rel ?? "noopener noreferrer" : rel}
      >
        {inner}
      </Link>
    );
  }
  return (
    <button type={type} className={classes} onClick={onClick} disabled={disabled} aria-label={ariaLabel}>
      {inner}
    </button>
  );
}