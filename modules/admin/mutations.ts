import "server-only";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { getDb } from "@/lib/db";
import { getAuthenticatedUser } from "@/modules/auth/authorization";
import { authResponse, isSameOrigin } from "@/modules/auth/http";

const name = z.string().trim().min(2).max(80);
const id = z.number().int().positive().max(2147483647);
const code = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z][A-Z_0-9]{1,29}$/);
const categorySchema = z.object({
  id: id.optional(),
  name,
  active: z.boolean(),
});
const roleSchema = z.object({
  id: id.optional(),
  name,
  code: code.optional(),
  permissionIds: z.array(id).max(100),
});
const assignSchema = z.object({ userId: z.uuid(), roleId: id });

function reply(status: number, message: string) {
  return authResponse(status, { message });
}

export async function manage(
  request: NextRequest,
  section: "categories" | "roles" | "assign",
) {
  if (!isSameOrigin(request)) return reply(403, "Origen no permitido.");
  try {
    const user = await getAuthenticatedUser();
    if (!user) return reply(401, "Inicia sesión nuevamente.");
    if (
      !user.permissions.includes(
        section === "categories" ? "categories-manage" : "roles-manage",
      )
    )
      return reply(403, "Acceso denegado.");

    const body: unknown = await request.json().catch(() => null);
    const db = getDb();
    if (section === "categories") {
      const result = categorySchema.safeParse(body);
      if (!result.success)
        return reply(400, "Revisa el nombre de la categoría.");
      const { id, name, active } = result.data;
      if (id)
        await db.category.update({ where: { id }, data: { name, active } });
      else {
        const code = name
          .normalize("NFD")
          .replace(/\p{M}/gu, "")
          .toUpperCase()
          .replace(/[^A-Z0-9]+/g, "_")
          .replace(/^_|_$/g, "");
        if (!code) return reply(400, "El nombre necesita letras o números.");
        await db.category.create({ data: { code, name, active } });
      }
      return reply(200, "Categoría guardada.");
    }

    if (section === "assign") {
      const result = assignSchema.safeParse(body);
      if (!result.success) return reply(400, "Selecciona un usuario y un rol.");
      const { userId, roleId } = result.data;
      const role = await db.role.findUnique({
        where: { id: roleId },
        select: { code: true },
      });
      if (!role || role.code === "ADMIN")
        return reply(400, "Selecciona un rol disponible.");
      const changed = await db.user.updateMany({
        where: { id: userId, role: { code: { not: "ADMIN" } } },
        data: { roleId },
      });
      return changed.count
        ? reply(200, "Rol del usuario actualizado.")
        : reply(404, "Usuario no disponible.");
    }

    const result = roleSchema.safeParse(body);
    if (!result.success)
      return reply(400, "Revisa el nombre, el código y los permisos.");
    const { id, name, code, permissionIds } = result.data;
    if (!id && (!code || code === "ADMIN"))
      return reply(400, "Elige un código de rol válido.");
    const ids = [...new Set(permissionIds)];
    const allowed = await db.permission.count({
      where: { id: { in: ids }, code: { not: "roles-manage" } },
    });
    if (allowed !== ids.length)
      return reply(403, "Uno de los permisos está reservado.");
    const permissions = ids.map((permissionId) => ({ permissionId }));
    if (id) {
      await db.role.update({
        where: { id, NOT: { code: "ADMIN" } },
        data: { name, permissions: { deleteMany: {}, create: permissions } },
      });
    } else if (code) {
      await db.role.create({
        data: { name, code, permissions: { create: permissions } },
      });
    }
    return reply(200, "Rol guardado.");
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    )
      return reply(409, "Ya existe un elemento con ese código.");
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    )
      return reply(404, "El elemento no existe o está reservado.");
    console.error(
      "Error en administración",
      error instanceof Error ? error.name : "UnknownError",
    );
    return reply(500, "No se pudo guardar el cambio.");
  }
}
