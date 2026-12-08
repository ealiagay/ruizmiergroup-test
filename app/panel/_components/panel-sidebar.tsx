import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { PortalBrand } from "@/components/portal-brand";
import { LogoutButton } from "./logout-button";

export function PanelSidebar() {
  return (
    <aside className="flex flex-wrap items-center gap-x-6 gap-y-4 border-b border-slate-200 bg-white px-5 py-4 md:min-h-svh md:flex-col md:items-stretch md:border-r md:border-b-0 md:py-6">
      <PortalBrand />
      <nav aria-label="Panel" className="md:mt-7 md:flex-1">
        <Link
          href="/panel"
          aria-current="page"
          className="flex items-center gap-2.5 rounded-lg bg-primary/8 px-3 py-2 text-sm font-medium text-primary"
        >
          <LayoutDashboard aria-hidden="true" className="size-4" />
          Resumen
        </Link>
      </nav>
      <div className="ml-auto md:ml-0 md:border-t md:border-slate-200 md:pt-4">
        <LogoutButton />
      </div>
    </aside>
  );
}
