import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/modules/auth/authorization";
import { listCategories } from "@/modules/properties/catalog";
import { getExchangeRate } from "@/modules/properties/exchange-rate";
import { PropertyForm } from "../_components/property-form";

export const instant = false;

export default function NewPropertyPage() {
  return (
    <Suspense fallback={<p role="status">Cargando formulario…</p>}>
      <NewProperty />
    </Suspense>
  );
}

async function NewProperty() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login?renew=1");
  if (!user.permissions.includes("properties-create"))
    redirect("/panel/propiedades");
  const [categories, rate] = await Promise.all([
    listCategories(),
    getExchangeRate().catch(() => null),
  ]);

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-3xl font-semibold tracking-tight">Nueva propiedad</h1>
      <PropertyForm
        categories={categories}
        exchangeRate={rate?.exchangeRate.toString()}
      />
    </section>
  );
}
