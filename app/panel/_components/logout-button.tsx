"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, LogOut } from "lucide-react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { notify } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";

export function LogoutButton() {
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function logout() {
    if (pending) return;
    setPending(true);

    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (response.ok) {
        notify({ title: "Sesión cerrada", type: "success", duration: 4000 });
        router.replace("/login");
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
        <Button variant="outline" disabled={pending} className="justify-start">
          {pending ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <LogOut aria-hidden="true" />
          )}
          {pending ? "Cerrando sesión…" : "Cerrar sesión"}
        </Button>
      }
    />
  );
}
