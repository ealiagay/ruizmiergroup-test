"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { notify } from "@/components/feedback/toast";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { textareaClass } from "@/components/properties/styles";

export function PropertyActions({
  id,
  returnUrl,
  canSubmit,
  canReview,
  canDelete,
}: {
  id: string;
  returnUrl: string;
  canSubmit: boolean;
  canReview: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [notes, setNotes] = useState("");
  const [pending, setPending] = useState(false);

  async function execute(action: "submit" | "approve" | "return" | "delete") {
    if (pending) return;
    setPending(true);
    try {
      const response = await fetch(
        `/api/properties/${id}`,
        action === "delete"
          ? { method: "DELETE" }
          : {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action, notes }),
            },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        notify({
          type: "error",
          title: data?.message ?? "No se pudo completar la acción.",
          duration: 0,
        });
        return;
      }
      notify({
        type: "success",
        title: data?.message ?? "Propiedad actualizada.",
      });
      if (action === "delete") router.replace(returnUrl);
      router.refresh();
    } catch {
      notify({ type: "error", title: "No pudimos conectar.", duration: 0 });
    } finally {
      setPending(false);
    }
  }

  if (!canSubmit && !canReview && !canDelete) return null;
  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      {canReview && (
        <div className="space-y-2">
          <Label htmlFor="notes">Observaciones para devolver</Label>
          <textarea
            id="notes"
            className={textareaClass}
            value={notes}
            maxLength={2000}
            rows={3}
            onChange={(event) => setNotes(event.target.value)}
          />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {canSubmit && (
          <Button disabled={pending} onClick={() => execute("submit")}>
            Enviar a revisión
          </Button>
        )}
        {canReview && (
          <>
            <Button disabled={pending} onClick={() => execute("approve")}>
              Aprobar y publicar
            </Button>
            <Button
              variant="outline"
              disabled={pending || !notes.trim()}
              onClick={() => execute("return")}
            >
              Devolver al agente
            </Button>
          </>
        )}
        {canDelete && (
          <ConfirmDialog
            trigger={
              <Button variant="outline" disabled={pending}>
                Eliminar borrador
              </Button>
            }
            title="¿Eliminar este borrador?"
            description="El borrador se quitará del panel y quedará registrado en la base de datos."
            confirmLabel="Eliminar borrador"
            onConfirm={() => execute("delete")}
          />
        )}
      </div>
    </div>
  );
}
