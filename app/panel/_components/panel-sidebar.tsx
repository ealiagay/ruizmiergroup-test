"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  FolderOpen,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";
import { PortalBrand } from "@/components/portal-brand";
import { LogoutButton } from "./logout-button";

export function PanelSidebar({
  canReadProperties,
  canManageCategories,
  canManageRoles,
}: {
  canReadProperties: boolean;
  canManageCategories: boolean;
  canManageRoles: boolean;
}) {
  const pathname = usePathname();
  const links = [
    {
      href: "/panel",
      name: "Dashboard",
      short: "Inicio",
      icon: LayoutDashboard,
    },
    ...(canReadProperties
      ? [
          {
            href: "/panel/propiedades",
            name: "Propiedades",
            short: "Propiedades",
            icon: Building2,
          },
        ]
      : []),
    ...(canManageCategories
      ? [
          {
            href: "/panel/admin/categorias",
            name: "Categorías",
            short: "Categorías",
            icon: FolderOpen,
          },
        ]
      : []),
    ...(canManageRoles
      ? [
          {
            href: "/panel/admin/roles",
            name: "Roles y permisos",
            short: "Roles",
            icon: ShieldCheck,
          },
        ]
      : []),
  ];

  return (
    <>
      <aside className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3 md:sticky md:top-0 md:h-svh md:flex-col md:items-stretch md:justify-start md:border-r md:border-b-0 md:px-5 md:py-5">
        <div className="flex items-center justify-between gap-1 md:border-b md:border-slate-200 md:pb-4">
          <PortalBrand />
          <div className="hidden md:block">
            <LogoutButton compact />
          </div>
        </div>
        <nav
          aria-label="Panel"
          className="fixed inset-x-0 bottom-0 z-30 flex items-stretch justify-around gap-0.5 border-t border-slate-200 bg-white px-1 pt-1 pb-[max(.25rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_#0f172a0a] md:static md:mt-2 md:flex-col md:items-stretch md:justify-start md:gap-1 md:border-0 md:p-0 md:shadow-none"
        >
          {links.map(({ href, name, short, icon: Icon }) => {
            const active =
              href === "/panel" ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-[11px] font-medium md:flex-none md:flex-row md:justify-start md:gap-2.5 md:px-3 md:py-2 md:text-sm ${active ? "bg-primary/8 text-primary" : "text-slate-600 hover:bg-slate-100"}`}
              >
                <Icon aria-hidden="true" className="size-5 md:size-4" />
                <span className="md:hidden">{short}</span>
                <span className="hidden md:inline">{name}</span>
              </Link>
            );
          })}
          <div className="flex min-w-0 flex-1 items-center justify-center md:hidden">
            <LogoutButton mobile />
          </div>
        </nav>
      </aside>
    </>
  );
}
