"use client";

import { useRouter } from "next/navigation";
import { PaginationLinks } from "./pagination-links";

export const pageSizes = [5, 10, 15, 20] as const;

export function TablePager({
  path,
  query,
  page,
  pages,
  size,
  total,
  label,
  pageKey = "page",
  sizeKey = "size",
}: {
  path: string;
  query: string;
  page: number;
  pages: number;
  size: number;
  total: number;
  label: string;
  pageKey?: string;
  sizeKey?: string;
}) {
  const router = useRouter();

  function href(number: number, count = size) {
    const params = new URLSearchParams(query);
    params.set(pageKey, String(number));
    params.set(sizeKey, String(count));
    return `${path}?${params}`;
  }

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-sm"
      aria-label={label}
    >
      <p className="text-muted-foreground">
        {total ? (page - 1) * size + 1 : 0}–{Math.min(page * size, total)} de{" "}
        {total}
      </p>
      <PaginationLinks
        page={page}
        pages={pages}
        href={(number) => href(number)}
      />
      <label className="flex items-center gap-2 text-sm">
        <span>Filas por página</span>
        <select
          aria-label={`Filas por página de ${label}`}
          value={size}
          onChange={(event) =>
            router.replace(href(1, Number(event.target.value)), {
              scroll: false,
            })
          }
          className="rounded-md border border-input bg-white px-2 py-1.5"
        >
          {pageSizes.map((count) => (
            <option key={count} value={count}>
              {count}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
