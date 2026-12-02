import Reveal from "./Reveal";

export default function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  light = false,
  className = "",
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
  light?: boolean;
  className?: string;
}) {
  const centered = align === "center";
  return (
    <Reveal className={`${centered ? "text-center" : "text-left"} ${className}`}>
      {eyebrow && (
        <p className={`eyebrow mb-4 ${centered ? "flex items-center justify-center gap-3" : "flex items-center gap-3"}`}>
          {centered && <span className="h-px w-8 bg-gold/60" aria-hidden />}
          {eyebrow}
          {centered && <span className="h-px w-8 bg-gold/60" aria-hidden />}
        </p>
      )}
      <h2 className={light ? "display-light" : "display"}>{title}</h2>
      {intro && (
        <p
          className={`mt-5 max-w-2xl text-[15.5px] leading-relaxed sm:text-base ${
            light ? "text-ivory/75" : "text-mist"
          } ${centered ? "mx-auto" : ""}`}
        >
          {intro}
        </p>
      )}
    </Reveal>
  );
}