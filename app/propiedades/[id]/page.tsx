import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ArrowLeft } from "lucide-react";
import { PortalBrand } from "@/components/portal-brand";
import { PropertyDetail } from "@/components/properties/property-detail";
import { getDb } from "@/lib/db";
import { publicProperties } from "@/modules/properties/catalog";

export default function PropertyPage({
  params,
}: PageProps<"/propiedades/[id]">) {
  return (
    <main className="min-h-svh bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-5 py-4 sm:px-10">
        <PortalBrand />
      </header>
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-primary"
        >
          <ArrowLeft aria-hidden="true" className="size-4" /> Volver al catálogo
        </Link>
        <Suspense fallback={<p role="status">Cargando propiedad…</p>}>
          <PublishedProperty params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function PublishedProperty({
  params,
}: {
  params: PageProps<"/propiedades/[id]">["params"];
}) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const item = await getDb().property.findFirst({
    where: { ...publicProperties, id },
    include: {
      category: { select: { name: true } },
      agent: { select: { name: true, lastName: true } },
    },
  });
  if (!item || !item.publishedAt) notFound();

  return (
    <PropertyDetail
      item={{
        ...item,
        priceUsd: item.priceUsd.toString(),
        priceBob: item.priceBob.toString(),
      }}
    />
  );
}
