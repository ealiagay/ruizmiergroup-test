"use client";

import { useState } from "react";
import { House } from "lucide-react";

const defaultPropertyImage =
  "https://res.cloudinary.com/dlbzwkfqb/image/upload/v1796753724/casa_vzt1lg.webp";

export function PropertyImage({
  src,
  alt,
  className = "",
  invalidLabel = "Sin imagen",
}: {
  src?: string | null;
  alt: string;
  className?: string;
  invalidLabel?: string;
}) {
  const image = src || defaultPropertyImage;
  const [failed, setFailed] = useState<string | null>(null);

  return (
    <div
      className={`relative grid place-items-center overflow-hidden bg-slate-100 ${className}`}
    >
      {image !== failed ? (
        // eslint-disable-next-line @next/next/no-img-element -- external user URLs are loaded by the browser, not the server
        <img
          src={image}
          alt={src ? alt : "Imagen ilustrativa de una propiedad"}
          className="absolute inset-0 size-full object-cover"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(image)}
        />
      ) : (
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <House aria-hidden="true" className="size-5" />{" "}
          {src ? invalidLabel : "Sin imagen"}
        </div>
      )}
    </div>
  );
}
