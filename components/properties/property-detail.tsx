import type { ReactNode } from "react";
import { MapPin } from "lucide-react";
import {
  formatPrice,
  propertyStatusLabels,
  type PropertyStatus,
} from "@/modules/properties/presentation";
import { PropertyImage } from "./property-image";

type Detail = {
  title: string;
  city: string;
  zone: string;
  imageUrl: string | null;
  description: string;
  category: { name: string };
  priceUsd: string;
  priceBob: string;
  exchangeRateDate: Date;
  publishedAt: Date | null;
  agent: { name: string; lastName: string | null };
};

export function PropertyDetail({
  item,
  status,
  children,
}: {
  item: Detail;
  status?: PropertyStatus;
  children?: ReactNode;
}) {
  return (
    <article className="grid items-start gap-5 md:grid-cols-[1.2fr_1fr]">
      <PropertyImage
        src={item.imageUrl}
        alt={item.title}
        className="aspect-[4/3] rounded-2xl"
      />
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-primary">
            {item.category.name}
          </p>
          {status && (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              {propertyStatusLabels[status]}
            </span>
          )}
        </div>
        <h1 className="break-words text-3xl font-semibold tracking-tight">
          {item.title}
        </h1>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin aria-hidden="true" className="size-4 shrink-0" /> {item.zone},{" "}
          {item.city}
        </p>
        <div className="border-y border-slate-200 py-4">
          <p className="text-2xl font-semibold">
            {formatPrice(item.priceUsd, "USD")}
          </p>
          <p className="text-sm text-muted-foreground">
            {formatPrice(item.priceBob, "BOB")} · Cambio del{" "}
            {item.exchangeRateDate.toISOString().slice(0, 10)}
          </p>
        </div>
        <p className="whitespace-pre-wrap break-words text-slate-700">
          {item.description}
        </p>
        <div className="space-y-1 text-sm text-muted-foreground">
          <p>
            Agente:{" "}
            {[item.agent.name, item.agent.lastName].filter(Boolean).join(" ")}
          </p>
          {item.publishedAt && (
            <p>
              Publicada el{" "}
              {new Intl.DateTimeFormat("es-BO", {
                dateStyle: "medium",
                timeZone: "America/La_Paz",
              }).format(item.publishedAt)}
            </p>
          )}
        </div>
        {children}
      </div>
    </article>
  );
}
