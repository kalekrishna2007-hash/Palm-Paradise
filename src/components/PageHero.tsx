export default function PageHero({
  image,
  imageAlt,
  eyebrow,
  title,
  intro,
}: {
  image: string;
  imageAlt: string;
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  return (
    <section className="relative flex min-h-[62vh] items-end overflow-hidden pt-[76px] sm:min-h-[58vh]">
      <img
        src={image}
        alt={imageAlt}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover animate-hero-zoom"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-palm-deep/85 via-palm-deep/40 to-palm-deep/30" aria-hidden />
      <div className="container-x relative pb-14 pt-24 sm:pb-16">
        <p className="eyebrow mb-4 flex items-center gap-3 animate-fade-up text-gold-light" style={{ animationDelay: "120ms" }}>
          <span className="h-px w-10 bg-gold/70" aria-hidden />
          {eyebrow}
        </p>
        <h1 className="display-light max-w-3xl animate-fade-up" style={{ animationDelay: "240ms" }}>
          {title}
        </h1>
        {intro && (
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ivory/80 animate-fade-up sm:text-base" style={{ animationDelay: "360ms" }}>
            {intro}
          </p>
        )}
      </div>
    </section>
  );
}