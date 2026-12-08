import { Suspense } from "react";
import { LogoutNotice } from "./(auth)/login/_components/logout-notice";
import { PublicLogin } from "./(auth)/login/_components/public-login";
import { PortalBrand } from "@/components/portal-brand";
import { PropertyFilters } from "@/components/properties/property-filters";
import { PublicPropertyFeed } from "@/components/properties/public-property-feed";
import {
  listCategories,
  listPublicProperties,
} from "@/modules/properties/catalog";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main className="min-h-svh bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:min-h-18 sm:px-8">
          <PortalBrand />
          <PublicLogin />
        </div>
      </header>
      <section className="border-b border-slate-200 bg-[#edf3fa]">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
            Encuentra tu próxima propiedad
          </h1>
        </div>
      </section>
      <section
        aria-label="Catálogo de propiedades"
        className="mx-auto max-w-7xl px-5 py-8 sm:px-8"
      >
        <Suspense fallback={<p role="status">Cargando propiedades…</p>}>
          <Catalog searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}

async function Catalog({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  const query = await searchParams;
  const [list, categories] = await Promise.all([
    listPublicProperties(query),
    listCategories(),
  ]);
  return (
    <>
      {query.logout === "1" && <LogoutNotice />}
      <div className="space-y-5">
        <PropertyFilters
          path="/"
          categories={categories}
          search={list.search}
          category={list.category}
        />
        <PublicPropertyFeed
          key={JSON.stringify([list.search, list.category])}
          {...list}
        />
      </div>
    </>
  );
}
