import Link from "next/link";
import { PencilLine, Users, Image as ImageIcon } from "lucide-react";
import { listActiveBanquets } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminBanquetsPage() {
  const banquets = await listActiveBanquets();

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-serif text-3xl font-semibold text-palm-deep sm:text-4xl">Banquet Halls</h1>
        <p className="mt-2 text-sm text-mist">
          Update the hall&apos;s name, description, capacity, facilities and photography — changes go live on the website immediately.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {banquets.map((b) => (
          <article key={b.id} className="overflow-hidden rounded-[4px] border border-sand bg-white shadow-sm">
            <div className="relative">
              <img src={b.images[0]} alt={b.name} className="aspect-[16/9] w-full object-cover" />
              <span className="absolute inset-0 bg-gradient-to-t from-palm-deep/55 to-transparent" aria-hidden />
              <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between p-5">
                <h2 className="font-serif text-2xl font-semibold text-ivory">{b.name}</h2>
                <span className="rounded-full border border-gold/60 bg-palm-deep/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-light">
                  {b.active ? "Live on site" : "Hidden"}
                </span>
              </div>
            </div>
            <div className="space-y-4 p-6">
              <p className="line-clamp-2 text-sm leading-relaxed text-mist">{b.description}</p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-[12.5px] text-mist">
                <span className="flex items-center gap-1.5">
                  <Users className="size-4 text-gold" strokeWidth={1.5} aria-hidden />
                  Capacity · {b.capacity}
                </span>
                <span className="flex items-center gap-1.5">
                  <ImageIcon className="size-4 text-gold" strokeWidth={1.5} aria-hidden />
                  {b.images.length} photos
                </span>
                <span>{b.facilities.length} facilities</span>
              </div>
              <Link
                href={`/admin/banquets/${b.id}`}
                className="inline-flex items-center gap-2 rounded-[2px] bg-palm px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-palm-dark"
              >
                <PencilLine className="size-4" strokeWidth={1.5} aria-hidden />
                Edit Hall
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}