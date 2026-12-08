import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/modules/auth/authorization";
import { PanelSidebar } from "./_components/panel-sidebar";

export const instant = false;

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <p role="status" className="p-6 text-sm text-muted-foreground">
          Cargando panel…
        </p>
      }
    >
      <ProtectedPanel>{children}</ProtectedPanel>
    </Suspense>
  );
}

async function ProtectedPanel({ children }: { children: ReactNode }) {
  if (!(await getAuthenticatedUser())) redirect("/login?renew=1");

  return (
    <div className="min-h-svh bg-slate-50 md:grid md:grid-cols-[15.5rem_minmax(0,1fr)]">
      <PanelSidebar />
      <main className="px-5 py-8 sm:p-9 lg:p-12">{children}</main>
    </div>
  );
}
