import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { ArrowLeft } from "lucide-react";
import { getDb } from "@/lib/db";
import { getAuthenticatedUser } from "@/modules/auth/authorization";
import { listCategories, panelProperties } from "@/modules/properties/catalog";
import { PropertyDetail } from "@/components/properties/property-detail";
import { PropertyActions } from "../_components/property-actions";
import { PropertyForm } from "../_components/property-form";

export const instant = false;

export default function PanelPropertyPage({
  params,
  searchParams,
}: PageProps<"/panel/propiedades/[id]">) {
  return (
    <Suspense fallback={<p role="status">Cargando propiedad…</p>}>
      <PanelProperty params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function PanelProperty({
  params,
  searchParams,
}: {
  params: PageProps<"/panel/propiedades/[id]">["params"];
  searchParams: PageProps<"/panel/propiedades/[id]">["searchParams"];
}) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login?renew=1");
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const returnUrl =
    typeof query.returnTo === "string" &&
    query.returnTo.startsWith("/panel/propiedades?")
      ? query.returnTo
      : "/panel/propiedades";
  if (
    !user.permissions.includes("properties-read") ||
    !z.uuid().safeParse(id).success
  )
    notFound();

  const reviewer = user.permissions.includes("properties-review");
  const item = await getDb().property.findFirst({
    where: {
      id,
      ...panelProperties(user.id, reviewer),
    },
    include: {
      category: { select: { name: true } },
      agent: { select: { name: true, lastName: true } },
    },
  });
  if (!item) notFound();

  const editable = item.status === "DRAFT" || item.status === "RETURNED";
  const owned = item.agentId === user.id;
  const canEdit =
    owned && editable && user.permissions.includes("properties-update");

  return (
    <section className="mx-auto max-w-4xl space-y-5">
      <Link
        href={returnUrl}
        className="inline-flex items-center gap-2 text-sm font-medium text-primary"
      >
        <ArrowLeft aria-hidden="true" className="size-4" /> Volver a propiedades
      </Link>
      <PropertyDetail
        item={{
          ...item,
          priceUsd: item.priceUsd.toString(),
          priceBob: item.priceBob.toString(),
        }}
        status={item.status}
      >
        {item.reviewNotes && (
          <div className="rounded-lg bg-amber-50 p-3 text-amber-950">
            <p className="font-semibold">Observación del supervisor</p>
            <p className="whitespace-pre-wrap break-words text-sm">
              {item.reviewNotes}
            </p>
          </div>
        )}
      </PropertyDetail>
      {canEdit && (
        <PropertyForm
          categories={await listCategories(item.categoryId)}
          exchangeRate={item.exchangeRate.toString()}
          returnUrl={returnUrl}
          initial={{
            id: item.id,
            title: item.title,
            description: item.description,
            city: item.city,
            zone: item.zone,
            categoryId: item.categoryId,
            priceUsd: item.priceUsd.toString(),
            imageUrl: item.imageUrl,
          }}
        />
      )}
      <PropertyActions
        id={item.id}
        returnUrl={returnUrl}
        canSubmit={
          owned && editable && user.permissions.includes("properties-submit")
        }
        canReview={reviewer && item.status === "IN_REVIEW"}
        canDelete={
          owned &&
          item.status === "DRAFT" &&
          user.permissions.includes("properties-delete")
        }
      />
    </section>
  );
}
