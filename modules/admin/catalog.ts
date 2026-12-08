import "server-only";
import { getDb } from "@/lib/db";

export type AdminQuery = {
  q?: string | string[];
  page?: string | string[];
  size?: string | string[];
};

export function parseAdminSize(value: string | string[] | null | undefined) {
  const size = typeof value === "string" ? Number(value) : 10;
  return [5, 10, 15, 20].includes(size) ? size : 10;
}

export async function adminList(
  section: "categories" | "roles",
  query: AdminQuery,
) {
  const db = getDb();
  const search =
    typeof query.q === "string" ? query.q.trim().slice(0, 100) : "";
  const requested =
    typeof query.page === "string" && /^\d{1,8}$/.test(query.page)
      ? Math.max(1, Number(query.page))
      : 1;
  const size = parseAdminSize(query.size);
  const where = {
    ...(section === "roles" ? { code: { not: "ADMIN" } } : {}),
    OR: [
      { name: { contains: search, mode: "insensitive" as const } },
      { code: { contains: search, mode: "insensitive" as const } },
    ],
  };
  const total =
    section === "categories"
      ? await db.category.count({ where })
      : await db.role.count({ where });
  const pages = Math.max(1, Math.ceil(total / size));
  const page = Math.min(requested, pages);
  const options = {
    where,
    orderBy: [{ name: "asc" as const }, { id: "asc" as const }],
    take: size,
    skip: (page - 1) * size,
  };

  if (section === "categories") {
    const rows = await db.category.findMany({
      ...options,
      include: { _count: { select: { properties: true } } },
    });
    return { section, rows, search, page, pages, total, size } as const;
  }

  const [rows, permissions] = await Promise.all([
    db.role.findMany({
      ...options,
      include: {
        permissions: { select: { permissionId: true } },
        _count: { select: { users: true } },
      },
    }),
    db.permission.findMany({
      orderBy: { name: "asc" },
    }),
  ]);
  return {
    section,
    rows,
    permissions,
    search,
    page,
    pages,
    total,
    size,
  } as const;
}
