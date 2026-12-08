"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { notify } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { nativeSelectClass } from "@/components/properties/styles";

type Item = {
  id: number;
  name: string;
  code: string;
  active?: boolean;
  selected?: number[];
};
type Permission = { id: number; name: string; code: string };

type CatalogFormProps = {
  section: "categorias" | "roles";
  item?: Item;
  permissions?: Permission[];
  onSaved?: () => void;
};

export function CatalogForm({
  section,
  item,
  permissions = [],
  onSaved,
}: CatalogFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body =
      section === "categorias"
        ? { id: item?.id, name: form.get("name"), active: form.has("active") }
        : {
            id: item?.id,
            name: form.get("name"),
            code: form.get("code") || undefined,
            permissionIds: form.getAll("permission").map(Number),
          };
    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/${section}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.message);
        return;
      }
      notify({ title: result.message, type: "success" });
      onSaved?.();
      router.refresh();
    } catch {
      setError("No pudimos conectar. Inténtalo nuevamente.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block space-y-1.5 text-sm font-medium">
        <span>Nombre</span>
        <Input
          required
          minLength={2}
          maxLength={80}
          name="name"
          defaultValue={item?.name ?? ""}
          className="h-10"
        />
      </label>
      {section === "categorias" ? (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="active"
            defaultChecked={item?.active ?? true}
          />{" "}
          Activa
        </label>
      ) : (
        <>
          {!item && (
            <label className="block space-y-1.5 text-sm font-medium">
              <span>Código</span>
              <Input
                name="code"
                required
                minLength={2}
                maxLength={30}
                placeholder="EJEMPLO"
                className="h-10"
              />
            </label>
          )}
          <fieldset className="grid gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-2">
            <legend className="px-1 text-sm font-medium">Permisos</legend>
            {permissions.map((permission) => (
              <label
                key={permission.id}
                className="flex items-center gap-2 text-sm"
              >
                <input
                  type="checkbox"
                  name="permission"
                  value={permission.id}
                  disabled={permission.code === "roles-manage"}
                  defaultChecked={item?.selected?.includes(permission.id)}
                />{" "}
                {permission.name}
                {permission.code === "roles-manage" && (
                  <span className="text-xs text-muted-foreground">
                    {" "}
                    · Solo administrador
                  </span>
                )}
              </label>
            ))}
          </fieldset>
        </>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <Button disabled={pending}>
        {pending ? "Guardando…" : item ? "Guardar cambios" : "Crear"}
      </Button>
    </form>
  );
}

export function UserRoleForm({
  userId,
  roleId,
  roles,
  onSaved,
}: {
  userId: string;
  roleId: number;
  roles: { id: number; name: string }[];
  onSaved?: () => void;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selected = Number(new FormData(event.currentTarget).get("roleId"));
    setPending(true);
    try {
      const response = await fetch("/api/admin/usuarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, roleId: selected }),
      });
      const { message } = await response.json();
      notify({ title: message, type: response.ok ? "success" : "error" });
      if (response.ok) {
        onSaved?.();
        router.refresh();
      }
    } catch {
      notify({ title: "No se pudo actualizar el rol.", type: "error" });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
      <label className="space-y-1 text-sm">
        <span className="sr-only">Rol</span>
        <select
          name="roleId"
          defaultValue={roleId}
          className={nativeSelectClass}
        >
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </label>
      <Button disabled={pending} variant="outline" className="h-10">
        Asignar rol
      </Button>
    </form>
  );
}
