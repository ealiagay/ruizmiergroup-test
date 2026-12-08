"use client";

import { useEffect, useRef, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  propertyStatusLabels,
  type PropertyStatus,
} from "@/modules/properties/presentation";
import { nativeSelectClass } from "./styles";

export function PropertyFilters({
  path,
  search,
  category = 0,
  categories,
  preservedQuery = "",
  statuses,
}: {
  path: string;
  search: string;
  category?: number;
  categories?: { id: number; name: string }[];
  preservedQuery?: string;
  statuses?: { selected?: PropertyStatus };
}) {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function submit(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (timer.current) clearTimeout(timer.current);
    if (!form.current) return;
    const data = new FormData(form.current);
    const query = new URLSearchParams(preservedQuery);
    query.delete("page");
    query.delete("q");
    query.delete("category");
    const text = String(data.get("q") ?? "").trim();
    const category = data.get("category");
    if (text) query.set("q", text);
    if (category) query.set("category", String(category));
    if (statuses) {
      const status = data.get("status");
      if (status) query.set("status", String(status));
      else query.delete("status");
    }
    router.replace(query.size ? `${path}?${query}` : path, { scroll: false });
  }

  return (
    <form
      ref={form}
      action={path}
      onSubmit={submit}
      className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4"
    >
      <div className="min-w-40 flex-1 space-y-2">
        <Label htmlFor="q">
          {categories ? "Buscar por título" : "Buscar por nombre"}
        </Label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-500"
          />
          <Input
            id="q"
            name="q"
            defaultValue={search}
            maxLength={100}
            className="h-10 pl-9"
            onChange={() => {
              if (timer.current) clearTimeout(timer.current);
              timer.current = setTimeout(() => submit(), 350);
            }}
          />
        </div>
      </div>
      {categories && (
        <div className="min-w-36 flex-1 space-y-2 sm:flex-none">
          <Label htmlFor="category">Categoría</Label>
          <select
            id="category"
            name="category"
            className={nativeSelectClass}
            defaultValue={category || ""}
            onChange={() => submit()}
          >
            <option value="">Todas</option>
            {categories.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.name}
              </option>
            ))}
          </select>
        </div>
      )}
      {statuses && (
        <div className="min-w-36 flex-1 space-y-2 sm:flex-none">
          <Label htmlFor="status">Estado</Label>
          <select
            id="status"
            name="status"
            className={nativeSelectClass}
            defaultValue={statuses.selected ?? ""}
            onChange={() => submit()}
          >
            <option value="">Todos</option>
            {Object.entries(propertyStatusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      )}
    </form>
  );
}
