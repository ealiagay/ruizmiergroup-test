import Link from "next/link";
import { Eye, MapPin } from "lucide-react";
import {
  formatPrice,
  propertyStatusLabels,
} from "@/modules/properties/presentation";
import { PropertyImage } from "./property-image";

export type PropertyCardData = {
  id: string;
  title: string;
  city: string;
  zone: string;
  imageUrl: string | null;
  priceUsd: string;
  category: { name: string };
  status: keyof typeof propertyStatusLabels;
};

export function PropertyCard({
  item,
  panel = false,
  compact = false,
  returnUrl,
}: {
  item: PropertyCardData;
  panel?: boolean;
  compact?: boolean;
  returnUrl?: string;
}) {
  return (
    <Link
      href={`${panel ? "/panel/propiedades" : "/propiedades"}/${item.id}${returnUrl ? "?" + new URLSearchParams({ returnTo: returnUrl }) : ""}`}
      className={`group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md ${compact ? "grid grid-cols-[6rem_minmax(0,1fr)] sm:grid-cols-[9rem_minmax(0,1fr)]" : "block"}`}
    >
      <PropertyImage
        src={item.imageUrl}
        alt={item.title}
        className={compact ? "min-h-28" : "aspect-[4/3]"}
      />
      <div className="min-w-0 space-y-2 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-primary">
            {item.category.name}
          </p>
          {panel && (
            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
              {propertyStatusLabels[item.status]}
            </span>
          )}
        </div>
        <h2 className="flex items-start justify-between gap-2 text-lg font-semibold leading-tight tracking-tight">
          <span className="min-w-0 break-words">{item.title}</span>
        </h2>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin aria-hidden="true" className="size-4 shrink-0" />
          {item.zone}, {item.city}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold tabular-nums">
            {formatPrice(item.priceUsd, "USD")}
          </p>
          {panel && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-primary group-hover:bg-slate-100">
              <Eye aria-hidden="true" className="size-4" /> Ver propiedad
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
