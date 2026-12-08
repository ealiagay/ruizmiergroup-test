import "server-only";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { getDb } from "@/lib/db";
import { propertyStatusLabels, type PropertyStatus } from "./presentation";

export const publicProperties: Prisma.PropertyWhereInput = {
  deletedAt: null,
  status: "APPROVED",
  publishedAt: { not: null },
};

export function panelProperties(
  userId: string,
  reviewer: boolean,
): Prisma.PropertyWhereInput {
  return {
    deletedAt: null,
    ...(reviewer
      ? { OR: [{ status: { not: "DRAFT" } }, { agentId: userId }] }
      : { agentId: userId }),
  };
}

export function listCategories(includeId?: number) {
  return getDb().category.findMany({
    where: {
      OR: [{ active: true }, ...(includeId ? [{ id: includeId }] : [])],
    },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

export type ListQuery = {
  page?: string | string[];
  q?: string | string[];
  category?: string | string[];
  status?: string | string[];
};

const cardFields = {
  id: true,
  title: true,
  city: true,
  zone: true,
  imageUrl: true,
  priceUsd: true,
  status: true,
  category: { select: { name: true } },
} satisfies Prisma.PropertySelect;

function serializeCards(
  items: Prisma.PropertyGetPayload<{ select: typeof cardFields }>[],
) {
  return items.map(({ priceUsd, ...item }) => ({
    ...item,
    priceUsd: priceUsd.toString(),
  }));
}

function positiveNumber(value: string | string[] | undefined) {
  return typeof value === "string" && /^\d{1,9}$/.test(value)
    ? Number(value)
    : 0;
}

function propertyFilters(query: ListQuery) {
  const search =
    typeof query.q === "string" ? query.q.trim().slice(0, 100) : "";
  const category = positiveNumber(query.category);
  const where: Prisma.PropertyWhereInput = {
    ...(search ? { title: { contains: search, mode: "insensitive" } } : {}),
    ...(category ? { categoryId: category } : {}),
  };
  return { search, category, where };
}

export async function listPublicProperties(
  query: ListQuery,
  after?: string | null,
) {
  const { search, category, where } = propertyFilters(query);
  const cursor = z.uuid().safeParse(after);
  const batchSize = 10;
  const rows = await getDb().property.findMany({
    where: { ...publicProperties, ...where },
    select: cardFields,
    orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
    ...(cursor.success ? { cursor: { id: cursor.data }, skip: 1 } : {}),
    take: batchSize + 1,
  });
  const items = rows.slice(0, batchSize);
  return {
    items: serializeCards(items),
    nextCursor: rows.length > batchSize ? items[batchSize - 1].id : null,
    search,
    category,
  };
}

export async function listPanelProperties(
  scope: Prisma.PropertyWhereInput,
  query: ListQuery,
) {
  const { search, category, where: filters } = propertyFilters(query);
  const status =
    typeof query.status === "string" &&
    Object.hasOwn(propertyStatusLabels, query.status)
      ? (query.status as PropertyStatus)
      : undefined;
  const where = { AND: [scope, filters, ...(status ? [{ status }] : [])] };
  const db = getDb();
  const pageSize = 6;
  const total = await db.property.count({ where });
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(positiveNumber(query.page) || 1, pages);
  const items = await db.property.findMany({
    where,
    select: cardFields,
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
    skip: (page - 1) * pageSize,
    take: pageSize,
  });

  return {
    items: serializeCards(items),
    page,
    pages,
    total,
    search,
    category,
    status,
  };
}
