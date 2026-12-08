import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PropertyList } from "@/components/properties/property-list";
import { getAuthenticatedUser } from "@/modules/auth/authorization";
import {
  listCategories,
  listPanelProperties,
  panelProperties,
} from "@/modules/properties/catalog";

export const instant = false;

export default function PanelProperties({
  searchParams,
}: PageProps<"/panel/propiedades">) {
  return (
    <Suspense fallback={<p role="status">Cargando propiedades…</p>}>
      <PropertyTable searchParams={searchParams} />
    </Suspense>
  );
}

async function PropertyTable({
  searchParams,
}: {
  searchParams: PageProps<"/panel/propiedades">["searchParams"];
}) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login?renew=1");
  if (!user.permissions.includes("properties-read"))
    return <p>Tu cuenta no tiene acceso a las propiedades.</p>;

  const reviewer = user.permissions.includes("properties-review");
  const [list, categories] = await Promise.all([
    searchParams.then((query) =>
      listPanelProperties(panelProperties(user.id, reviewer), query),
    ),
    listCategories(),
  ]);

  return (
    <section className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5">
        <h1 className="text-3xl font-semibold tracking-tight">
          {reviewer ? "Revisión de propiedades" : "Mis propiedades"}
        </h1>
        {user.permissions.includes("properties-create") && (
          <Link href="/panel/propiedades/nueva" className={buttonVariants()}>
            <Plus aria-hidden="true" /> Nueva propiedad
          </Link>
        )}
      </header>
      <PropertyList
        path="/panel/propiedades"
        {...list}
        categories={categories}
      />
    </section>
  );
}
