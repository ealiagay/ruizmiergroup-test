"use client";

import { useState } from "react";
import { Grid2X2, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PropertyCard, type PropertyCardData } from "./property-card";

export function PropertyGallery({
  items,
  panel,
  total,
  returnUrl,
}: {
  items: PropertyCardData[];
  panel?: boolean;
  total: number;
  returnUrl?: string;
}) {
  const [view, setView] = useState<"grid" | "list">("grid");
  const compact = Boolean(panel) || view === "list";
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground" role="status">
          {total} {total === 1 ? "propiedad" : "propiedades"}
        </p>
        {!panel && items.length > 0 && (
          <div
            className="flex gap-1 rounded-lg border bg-white p-1"
            role="group"
            aria-label="Vista del catálogo"
          >
            <Button
              type="button"
              size="icon-sm"
              variant={view === "grid" ? "secondary" : "ghost"}
              aria-label="Cuadrícula"
              aria-pressed={view === "grid"}
              onClick={() => setView("grid")}
            >
              <Grid2X2 aria-hidden="true" />
            </Button>
            <Button
              type="button"
              size="icon-sm"
              variant={view === "list" ? "secondary" : "ghost"}
              aria-label="Lista"
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
            >
              <List aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
      {items.length ? (
        <div
          className={
            compact
              ? "grid gap-2"
              : "grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 xl:grid-cols-3"
          }
        >
          {items.map((item) => (
            <PropertyCard
              key={item.id}
              item={item}
              panel={panel}
              returnUrl={returnUrl}
              compact={compact}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-muted-foreground">
          No hay propiedades para mostrar.
        </p>
      )}
    </>
  );
}
