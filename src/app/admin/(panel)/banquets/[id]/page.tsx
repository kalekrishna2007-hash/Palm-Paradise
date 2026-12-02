import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { getBanquetById } from "@/lib/db";
import BanquetEditForm from "@/components/admin/BanquetEditForm";

export const dynamic = "force-dynamic";

export default async function AdminBanquetEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const banquet = await getBanquetById(Number(id));
  if (!banquet) notFound();

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center gap-4">
        <Link
          href="/admin/banquets"
          className="grid size-10 place-items-center rounded-[3px] border border-sand-dark/60 bg-white text-palm transition-colors hover:border-gold hover:text-gold"
          aria-label="Back to banquet halls"
        >
          <ArrowLeft className="size-4.5" strokeWidth={1.5} />
        </Link>
        <div>
          <h1 className="font-serif text-3xl font-semibold text-palm-deep sm:text-4xl">Edit {banquet.name}</h1>
          <p className="mt-1 text-sm text-mist">Changes are published to the website immediately.</p>
        </div>
      </header>

      <BanquetEditForm banquet={banquet} />
    </div>
  );
}