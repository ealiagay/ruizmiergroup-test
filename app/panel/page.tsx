import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PortalBrand } from "@/components/portal-brand";
import { getAuthenticatedUser } from "@/modules/auth/authorization";

export const instant = false;
export const metadata: Metadata = { title: "Dashboard" };

const roleNames: Record<string, string> = {
  ADMIN: "Administrador",
  AGENT: "Agente",
  SUPERVISOR: "Supervisor",
};

export default async function PanelPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login?renew=1");

  return (
    <section className="mx-auto flex min-h-[50vh] max-w-4xl flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-10">
      <PortalBrand />
      <h1 className="break-words text-3xl font-semibold tracking-tight sm:text-4xl">
        Te damos la bienvenida, {user.name}
      </h1>
      <p className="rounded-full bg-primary/8 px-3 py-1 text-sm font-medium text-primary">
        {roleNames[user.role] ?? user.role}
      </p>
    </section>
  );
}
