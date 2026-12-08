"use client";

import { Eye, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { CatalogForm, UserRoleForm } from "./admin-form";

export function CatalogEditor({
  section,
  item,
  permissions,
}: Parameters<typeof CatalogForm>[0]) {
  const isCategory = section === "categorias";
  const label = item
    ? isCategory
      ? "Editar categoría"
      : "Editar rol"
    : isCategory
      ? "Nueva categoría"
      : "Nuevo rol";
  const Icon = item ? Pencil : Plus;

  return (
    <FormDialog
      title={label}
      trigger={
        <Button
          size={item ? "icon-sm" : "default"}
          variant={item ? "ghost" : "default"}
          aria-label={item ? `${label}: ${item.name}` : label}
          title={item ? label : undefined}
        >
          <Icon aria-hidden="true" />
          {!item && label}
        </Button>
      }
    >
      {(close) => (
        <CatalogForm
          section={section}
          item={item}
          permissions={permissions}
          onSaved={close}
        />
      )}
    </FormDialog>
  );
}

export function AdminDetails({
  name,
  lines,
  permissions,
}: {
  name: string;
  lines: string[];
  permissions?: string[];
}) {
  return (
    <FormDialog
      title={name}
      trigger={
        <Button
          size="icon-sm"
          variant="ghost"
          title="Ver detalle"
          aria-label={`Ver ${name}`}
        >
          <Eye aria-hidden="true" />
        </Button>
      }
    >
      <div className="space-y-2 text-sm text-slate-700">
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
        {permissions && (
          <ul className="list-disc space-y-1 pl-5">
            {permissions.map((permission) => (
              <li key={permission}>{permission}</li>
            ))}
          </ul>
        )}
      </div>
    </FormDialog>
  );
}

export function UserRoleEditor({
  user,
  roles,
}: {
  user: { id: string; roleId: number; name: string; email: string };
  roles: { id: number; name: string }[];
}) {
  return (
    <FormDialog
      title={`Asignar rol a ${user.name}`}
      trigger={
        <Button
          size="icon-sm"
          variant="ghost"
          title="Asignar rol"
          aria-label={`Editar rol de ${user.name}`}
        >
          <Pencil aria-hidden="true" />
        </Button>
      }
    >
      {(close) => (
        <UserRoleForm
          userId={user.id}
          roleId={user.roleId}
          roles={roles}
          onSaved={close}
        />
      )}
    </FormDialog>
  );
}
