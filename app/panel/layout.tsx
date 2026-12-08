import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/modules/auth/authorization";
import { PanelSidebar } from "./_components/panel-sidebar";
import { SessionHistoryGuard } from "./_components/session-history-guard";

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
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login?renew=1");

  return (
    <SessionHistoryGuard>
      <div className="min-h-svh bg-slate-50 md:grid md:grid-cols-[15.5rem_minmax(0,1fr)]">
        <PanelSidebar
          canReadProperties={user.permissions.includes("properties-read")}
          canManageCategories={user.permissions.includes("categories-manage")}
          canManageRoles={user.permissions.includes("roles-manage")}
        />
        <main className="min-w-0 px-4 pt-6 pb-24 sm:px-8 md:py-8 lg:px-12">
          {children}
        </main>
      </div>
    </SessionHistoryGuard>
  );
}
