"use client";

import { useState } from "react";
import { LoaderCircle, LogOut } from "lucide-react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { notify } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";

export function LogoutButton({
  compact = false,
  mobile = false,
}: {
  compact?: boolean;
  mobile?: boolean;
}) {
  const [pending, setPending] = useState(false);

  async function logout() {
    if (pending) return;
    setPending(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (response.ok) {
        window.location.replace("/?logout=1");
        return;
      }
      const result = await response.json().catch(() => null);
      notify({
        title: result?.message || "No se pudo cerrar sesión.",
        type: "error",
        duration: 0,
      });
    } catch {
      notify({
        title: "No se pudo conectar.",
        description: "Inténtalo nuevamente.",
        type: "error",
        duration: 0,
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <ConfirmDialog
      title="¿Cerrar sesión?"
      description="Tendrás que volver a iniciar sesión para acceder al panel."
      confirmLabel="Cerrar sesión"
      onConfirm={logout}
      trigger={
        <Button
          variant="ghost"
          disabled={pending}
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
          size={compact ? "icon-sm" : "default"}
          className={
            mobile
              ? "h-auto w-full flex-col gap-1 px-1 py-1.5 text-[11px] text-slate-600"
              : "text-slate-600"
          }
        >
          {pending ? (
            <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          ) : (
            <LogOut aria-hidden="true" className="size-5" />
          )}
          {mobile && <span>Salir</span>}
        </Button>
      }
    />
  );
}
