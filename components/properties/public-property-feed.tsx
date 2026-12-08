"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { PropertyCardData } from "./property-card";
import { PropertyGallery } from "./property-gallery";

type PropertyBatch = { items: PropertyCardData[]; nextCursor: string | null };

export function PublicPropertyFeed({
  items,
  nextCursor,
  search,
  category,
}: PropertyBatch & {
  search: string;
  category: number;
}) {
  const [batch, setBatch] = useState({ items, nextCursor });
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const loadButton = useRef<HTMLButtonElement>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  const loadMore = useCallback(async () => {
    if (!batch.nextCursor || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setFailed(false);
    try {
      const query = new URLSearchParams({ after: batch.nextCursor });
      if (search) query.set("q", search);
      if (category) query.set("category", String(category));

      const response = await fetch("/api/catalogo?" + query, {
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("No se pudo cargar el catálogo");
      const next: PropertyBatch = await response.json();
      setBatch((current) => {
        const shown = new Set(current.items.map(({ id }) => id));
        return {
          items: [
            ...current.items,
            ...next.items.filter(({ id }) => !shown.has(id)),
          ],
          nextCursor: next.nextCursor,
        };
      });
    } catch {
      if (!controller.signal.aborted) setFailed(true);
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [batch.nextCursor, category, search]);

  useEffect(() => {
    if (
      !loadButton.current ||
      loading ||
      failed ||
      !("IntersectionObserver" in window)
    )
      return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void loadMore();
      },
      { rootMargin: "0px 0px 360px 0px" },
    );
    observer.observe(loadButton.current);
    return () => observer.disconnect();
  }, [failed, loadMore, loading]);

  return (
    <>
      <PropertyGallery items={batch.items} total={batch.items.length} />
      {failed && (
        <p role="alert" className="text-center text-sm text-red-700">
          No se pudieron cargar más propiedades.
        </p>
      )}
      {batch.nextCursor && (
        <div className="flex justify-center">
          <Button
            ref={loadButton}
            variant="outline"
            disabled={loading}
            onClick={() => void loadMore()}
          >
            {loading
              ? "Cargando…"
              : failed
                ? "Reintentar"
                : "Ver más propiedades"}
          </Button>
        </div>
      )}
    </>
  );
}
