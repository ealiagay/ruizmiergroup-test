import { Suspense, type ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/modules/auth/authorization";
import { getDb } from "@/lib/db";
import { adminList, parseAdminSize } from "@/modules/admin/catalog";
import { TablePager } from "@/components/ui/table-pager";
import { PropertyFilters } from "@/components/properties/property-filters";
import {
  CatalogEditor,
  AdminDetails,
  UserRoleEditor,
} from "../../_components/admin-dialogs";

export const instant = false;

export default function AdminPage(props: PageProps<"/panel/admin/[section]">) {
  return (
    <Suspense fallback={<p role="status">Cargando administración…</p>}>
      <AdminContent {...props} />
    </Suspense>
  );
}

function AdminTable({
  headers,
  children,
  pagination,
}: {
  headers: string[];
  children: ReactNode;
  pagination: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              {headers.map((label) => (
                <th
                  key={label}
                  scope="col"
                  className="whitespace-nowrap px-4 py-3 font-semibold"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">{children}</tbody>
        </table>
      </div>
      {pagination}
    </div>
  );
}

async function AdminContent({
  params,
  searchParams,
}: PageProps<"/panel/admin/[section]">) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login?renew=1");
  const [{ section }, query] = await Promise.all([params, searchParams]);
  if (section !== "categorias" && section !== "roles") notFound();
  if (
    !user.permissions.includes(
      section === "categorias" ? "categories-manage" : "roles-manage",
    )
  )
    notFound();

  const result = await adminList(
    section === "categorias" ? "categories" : "roles",
    query,
  );
  const path = `/panel/admin/${section}`;
  const queryString = new URLSearchParams();
  for (const key of ["q", "size", "page", "users", "userSize"] as const) {
    if (typeof query[key] === "string") queryString.set(key, query[key]);
  }

  const pager = (
    <TablePager
      path={path}
      query={queryString.toString()}
      page={result.page}
      pages={result.pages}
      size={result.size}
      total={result.total}
      label={section === "categorias" ? "Categorías" : "Roles"}
    />
  );

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">
          {section === "categorias" ? "Categorías" : "Roles y permisos"}
        </h1>
        <CatalogEditor
          section={section}
          permissions={
            result.section === "roles"
              ? result.permissions.filter(({ code }) => code !== "roles-manage")
              : undefined
          }
        />
      </div>
      <PropertyFilters
        path={path}
        search={result.search}
        preservedQuery={queryString.toString()}
      />
      {result.section === "categories" ? (
        <AdminTable
          headers={["Nombre", "Estado", "Propiedades", "Acciones"]}
          pagination={pager}
        >
          {result.rows.length === 0 && (
            <tr>
              <td colSpan={4} className="p-4 text-muted-foreground">
                No hay categorías para mostrar.
              </td>
            </tr>
          )}
          {result.rows.map((item) => (
            <tr key={item.id}>
              <th scope="row" className="px-4 py-2 font-medium">
                {item.name}
              </th>
              <td className="px-4 py-2">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${item.active ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`}
                >
                  {item.active ? "Activa" : "Inactiva"}
                </span>
              </td>
              <td className="px-4 py-2">{item._count.properties}</td>
              <td className="px-4 py-2">
                <div className="flex gap-1">
                  <AdminDetails
                    name={item.name}
                    lines={[
                      item.active ? "Activa" : "Inactiva",
                      `${item._count.properties} propiedades`,
                    ]}
                  />
                  <CatalogEditor section="categorias" item={item} />
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      ) : (
        <>
          <AdminTable
            headers={["Rol", "Permisos", "Usuarios", "Acciones"]}
            pagination={pager}
          >
            {result.rows.length === 0 && (
              <tr>
                <td colSpan={4} className="p-4 text-muted-foreground">
                  No hay roles para mostrar.
                </td>
              </tr>
            )}
            {result.rows.map((item) => {
              const selected = item.permissions.map(
                ({ permissionId }) => permissionId,
              );
              return (
                <tr key={item.id}>
                  <th scope="row" className="px-4 py-2 font-medium">
                    {item.name}
                  </th>
                  <td className="px-4 py-2">{selected.length}</td>
                  <td className="px-4 py-2">{item._count.users}</td>
                  <td className="px-4 py-2">
                    <div className="flex gap-1">
                      <AdminDetails
                        name={item.name}
                        lines={[item.code, `${item._count.users} usuarios`]}
                        permissions={result.permissions
                          .filter((permission) =>
                            selected.includes(permission.id),
                          )
                          .map(({ name }) => name)}
                      />
                      <CatalogEditor
                        section="roles"
                        item={{ ...item, selected }}
                        permissions={result.permissions.filter(
                          ({ code }) => code !== "roles-manage",
                        )}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </AdminTable>
          <UserRoles query={queryString.toString()} />
        </>
      )}
    </section>
  );
}

async function UserRoles({ query }: { query: string }) {
  const db = getDb();
  const params = new URLSearchParams(query);
  const where = { role: { code: { not: "ADMIN" } } };
  const size = parseAdminSize(params.get("userSize"));
  const [total, roles] = await Promise.all([
    db.user.count({ where }),
    db.role.findMany({
      where: { code: { not: "ADMIN" } },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / size));
  const requested = Number(params.get("users"));
  const page = Number.isSafeInteger(requested)
    ? Math.min(pages, Math.max(1, requested))
    : 1;
  const users = await db.user.findMany({
    where,
    take: size,
    skip: (page - 1) * size,
    orderBy: { email: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      roleId: true,
      role: { select: { name: true } },
    },
  });

  return (
    <section className="space-y-4 pt-4">
      <h2 className="text-xl font-semibold">Asignar roles a usuarios</h2>
      <AdminTable
        headers={["Usuario", "Correo", "Rol", "Acciones"]}
        pagination={
          <TablePager
            path="/panel/admin/roles"
            query={query}
            page={page}
            pages={pages}
            size={size}
            total={total}
            label="Usuarios"
            pageKey="users"
            sizeKey="userSize"
          />
        }
      >
        {users.map((user) => (
          <tr key={user.id}>
            <th scope="row" className="px-4 py-2 font-medium">
              {user.name}
            </th>
            <td className="break-all px-4 py-2">{user.email}</td>
            <td className="px-4 py-2">{user.role.name}</td>
            <td className="px-4 py-2">
              <div className="flex gap-1">
                <AdminDetails
                  name={user.name}
                  lines={[user.email, user.role.name]}
                />
                <UserRoleEditor user={user} roles={roles} />
              </div>
            </td>
          </tr>
        ))}
      </AdminTable>
    </section>
  );
}
