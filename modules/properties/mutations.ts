import "server-only";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { Prisma, type PropertyStatus } from "@/generated/prisma/client";
import { getDb } from "@/lib/db";
import { getAuthenticatedUser } from "@/modules/auth/authorization";
import { authResponse, isSameOrigin } from "@/modules/auth/http";
import { getExchangeRate } from "./exchange-rate";
import { removeImage, uploadImage } from "./images";
import {
  imageFileSchema,
  imageMaxBytes,
  propertySchema,
  transitionSchema,
} from "./schema";

const editableStatuses: PropertyStatus[] = ["DRAFT", "RETURNED"];

function problem(status: number, message: string) {
  return authResponse(status, { message });
}

async function propertyForm(request: NextRequest) {
  if (
    Number(request.headers.get("content-length")) >
    imageMaxBytes + 128 * 1024
  )
    return null;
  const form = await request.formData().catch(() => null);
  if (!form) return null;
  const input = propertySchema.safeParse(Object.fromEntries(form));
  const file = form.get("imageFile");
  const image = file instanceof File && file.size ? file : null;
  if (!input.success || (image && !imageFileSchema.safeParse(image).success))
    return null;
  return { data: input.data, image };
}

export async function mutateProperty(
  request: NextRequest,
  method: "create" | "update" | "delete" | "transition",
  id?: string,
) {
  if (!isSameOrigin(request)) return problem(403, "Origen no permitido.");
  if (id && !z.uuid().safeParse(id).success)
    return problem(404, "Propiedad no encontrada.");

  let uploaded: string | null = null;
  try {
    const user = await getAuthenticatedUser();
    if (!user)
      return problem(401, "Tu sesión expiró. Inicia sesión nuevamente.");

    const db = getDb();
    const permission = `properties-${method}`;
    if (method !== "transition" && !user.permissions.includes(permission))
      return problem(403, "Acceso denegado.");

    if (method === "transition") {
      const input = transitionSchema.safeParse(
        await request.json().catch(() => null),
      );
      if (!input.success)
        return problem(400, "Revisa la acción y las observaciones.");
      const action = input.data;
      const submitting = action.action === "submit";
      if (
        !user.permissions.includes(
          submitting ? "properties-submit" : "properties-review",
        )
      )
        return problem(403, "Acceso denegado.");
      const updated = await db.property.updateMany({
        where: {
          id,
          deletedAt: null,
          ...(submitting ? { agentId: user.id } : {}),
          status: { in: submitting ? [...editableStatuses] : ["IN_REVIEW"] },
        },
        data: {
          status: submitting
            ? "IN_REVIEW"
            : action.action === "approve"
              ? "APPROVED"
              : "RETURNED",
          publishedAt: action.action === "approve" ? new Date() : null,
          reviewNotes: action.action === "return" ? action.notes : null,
        },
      });
      return updated.count
        ? problem(200, "Estado actualizado.")
        : problem(409, "La propiedad cambió de estado o no está disponible.");
    }

    const existing = id
      ? await db.property.findFirst({
          where: { id, agentId: user.id, deletedAt: null },
        })
      : null;
    if (id && !existing) return problem(404, "Propiedad no encontrada.");
    if (method === "delete") {
      const deleted = await db.property.updateMany({
        where: {
          id,
          deletedAt: null,
          agentId: user.id,
          status: "DRAFT",
          updatedAt: existing?.updatedAt,
        },
        data: { deletedAt: new Date() },
      });
      if (!deleted.count)
        return problem(409, "Solo se pueden eliminar borradores.");
      return problem(200, "Propiedad eliminada.");
    }

    if (existing && !editableStatuses.includes(existing.status))
      return problem(409, "La propiedad ya no se puede editar.");
    const form = await propertyForm(request);
    if (!form)
      return problem(
        400,
        "Revisa los campos. La imagen debe ser JPG, PNG o WebP de hasta 5 MB.",
      );
    if (
      !(await db.category.findUnique({
        where: {
          id: form.data.categoryId,
          ...(existing?.categoryId === form.data.categoryId
            ? {}
            : { active: true }),
        },
        select: { id: true },
      }))
    )
      return problem(400, "Selecciona una categoría válida.");

    const rate = existing
      ? {
          exchangeRate: existing.exchangeRate,
          exchangeRateDate: existing.exchangeRateDate,
        }
      : await getExchangeRate().catch(() => null);
    if (!rate)
      return problem(
        503,
        "No pudimos consultar el tipo de cambio. Tus datos siguen en el formulario.",
      );

    let imageData = {
      imageUrl: form.data.imageUrl || null,
      imagePublicId:
        existing && existing.imageUrl === form.data.imageUrl
          ? existing.imagePublicId
          : null,
    };
    if (form.image) {
      const result = await uploadImage(form.image).catch(() => null);
      if (!result)
        return problem(
          502,
          "No pudimos subir la imagen. Reintenta o pega una URL.",
        );
      imageData = result;
      uploaded = result.imagePublicId;
    }

    const priceUsd = new Prisma.Decimal(form.data.priceUsd);
    const data = {
      ...form.data,
      ...imageData,
      ...rate,
      priceUsd,
      priceBob: priceUsd.mul(rate.exchangeRate).toDecimalPlaces(2),
    };
    if (existing) {
      const updated = await db.property.updateMany({
        where: {
          id,
          deletedAt: null,
          agentId: user.id,
          status: { in: [...editableStatuses] },
          updatedAt: existing.updatedAt,
        },
        data,
      });
      if (!updated.count)
        return problem(
          409,
          "La propiedad cambió. Recarga la página y vuelve a intentarlo.",
        );
    } else {
      await db.property.create({ data: { ...data, agentId: user.id } });
    }

    uploaded = null;
    if (
      existing?.imagePublicId &&
      existing.imagePublicId !== imageData.imagePublicId
    )
      await removeImage(existing.imagePublicId);
    return problem(
      existing ? 200 : 201,
      existing ? "Cambios guardados." : "Borrador creado.",
    );
  } catch (error) {
    console.error(
      "Error al guardar una operación de propiedades",
      error instanceof Error ? error.name : "UnknownError",
    );
    return problem(500, "No pudimos completar la operación.");
  } finally {
    if (uploaded) await removeImage(uploaded);
  }
}
