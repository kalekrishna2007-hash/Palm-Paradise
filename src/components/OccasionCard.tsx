export default function OccasionCard({
  name,
  image,
  storeName,
}: {
  name: string;
  image: string;
  storeName: string;
}) {
  return (
    <figure className="group relative overflow-hidden rounded-[3px]">
      <img
        src={image}
        alt={`${name} at ${storeName}`}
        loading="lazy"
        className="aspect-[3/4] w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-palm-deep/80 via-palm-deep/10 to-transparent" aria-hidden />
      <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100" aria-hidden />
      <figcaption className="absolute bottom-0 left-0 right-0 p-5">
        <span className="mb-2 block h-px w-8 bg-gold/80" aria-hidden />
        <span className="font-serif text-xl font-medium text-ivory sm:text-[22px]">{name}</span>
      </figcaption>
    </figure>
  );
}