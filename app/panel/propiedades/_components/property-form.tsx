"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { notify } from "@/components/feedback/toast";
import { PropertyImage } from "@/components/properties/property-image";
import {
  nativeSelectClass,
  textareaClass,
} from "@/components/properties/styles";
import { formatPrice } from "@/modules/properties/presentation";
import {
  imageFileSchema,
  imageMimeTypes,
  propertySchema,
} from "@/modules/properties/schema";

type InitialProperty = {
  id: string;
  title: string;
  description: string;
  city: string;
  zone: string;
  categoryId: number;
  priceUsd: string;
  imageUrl: string | null;
};

export function PropertyForm({
  categories,
  exchangeRate,
  initial,
  returnUrl = "/panel/propiedades",
}: {
  categories: { id: number; name: string }[];
  initial?: InitialProperty;
  returnUrl?: string;
  exchangeRate?: string;
}) {
  const router = useRouter();
  const [price, setPrice] = useState(initial?.priceUsd ?? "");
  const [mode, setMode] = useState<"url" | "file">("url");
  const [url, setUrl] = useState(initial?.imageUrl ?? "");
  const [previewUrl, setPreviewUrl] = useState(initial?.imageUrl ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(
    () => () => {
      if (filePreview) URL.revokeObjectURL(filePreview);
    },
    [filePreview],
  );

  useEffect(() => {
    const timer = setTimeout(() => setPreviewUrl(url.trim()), 350);
    return () => clearTimeout(timer);
  }, [url]);

  function chooseMode(next: "url" | "file") {
    if (next === mode) return;
    setMode(next);
    setMessage("");
    setFile(null);
    setFilePreview("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setMessage("");
    const form = new FormData(event.currentTarget);
    form.set(
      "imageUrl",
      mode === "url" ? url.trim() : (initial?.imageUrl ?? ""),
    );
    if (mode === "file" && file) form.set("imageFile", file);
    if (mode === "file" && !file) {
      setMessage("Selecciona una imagen o cambia a la opción de URL.");
      return;
    }
    if (!propertySchema.safeParse(Object.fromEntries(form)).success) {
      setMessage("Revisa los campos obligatorios, el precio y la URL HTTPS.");
      return;
    }

    setPending(true);
    try {
      const response = await fetch(
        initial ? `/api/properties/${initial.id}` : "/api/properties",
        { method: initial ? "PATCH" : "POST", body: form },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setMessage(data?.message ?? "No pudimos guardar la propiedad.");
        return;
      }
      notify({
        title: data?.message ?? "Propiedad guardada.",
        type: "success",
      });
      router.push(returnUrl);
      router.refresh();
    } catch {
      setMessage("No pudimos conectar. Tus datos siguen en el formulario.");
    } finally {
      setPending(false);
    }
  }

  const validatedUrl = propertySchema.shape.imageUrl.safeParse(previewUrl);
  const preview =
    mode === "file"
      ? filePreview || initial?.imageUrl || ""
      : validatedUrl.success
        ? validatedUrl.data
        : "";

  return (
    <form
      onSubmit={submit}
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8"
    >
      <div className="space-y-2">
        <Label htmlFor="title">Título</Label>
        <Input
          id="title"
          name="title"
          required
          minLength={3}
          maxLength={120}
          defaultValue={initial?.title}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="city">Ciudad</Label>
          <Input
            id="city"
            name="city"
            required
            maxLength={80}
            defaultValue={initial?.city}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="zone">Zona</Label>
          <Input
            id="zone"
            name="zone"
            required
            maxLength={100}
            defaultValue={initial?.zone}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="categoryId">Categoría</Label>
          <select
            id="categoryId"
            name="categoryId"
            className={nativeSelectClass}
            required
            defaultValue={initial?.categoryId ?? ""}
          >
            <option value="" disabled>
              Selecciona una categoría
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="priceUsd">Precio (USD)</Label>
          <Input
            id="priceUsd"
            name="priceUsd"
            required
            type="number"
            min="0.01"
            max="999999999999.99"
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
          />
          {exchangeRate ? (
            <p className="flex flex-wrap justify-between gap-1 text-xs text-muted-foreground">
              <span>Tasa: {exchangeRate} Bs/USD</span>
              {Number(price) > 0 && (
                <strong className="text-slate-700">
                  ≈{" "}
                  {formatPrice(
                    String(Number(price) * Number(exchangeRate)),
                    "BOB",
                  )}
                </strong>
              )}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              La tasa se consultará al guardar.
            </p>
          )}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Descripción</Label>
        <textarea
          id="description"
          name="description"
          rows={5}
          required
          maxLength={10000}
          className={textareaClass}
          defaultValue={initial?.description}
        />
      </div>
      <fieldset className="space-y-4 rounded-xl border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold">
          Imagen principal (opcional)
        </legend>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            aria-pressed={mode === "url"}
            variant={mode === "url" ? "secondary" : "outline"}
            onClick={() => chooseMode("url")}
          >
            <Link2 aria-hidden="true" /> Pegar URL
          </Button>
          <Button
            type="button"
            aria-pressed={mode === "file"}
            variant={mode === "file" ? "secondary" : "outline"}
            onClick={() => chooseMode("file")}
          >
            <ImagePlus aria-hidden="true" /> Subir imagen
          </Button>
        </div>
        {mode === "url" ? (
          <div key="image-url" className="space-y-2">
            <Label htmlFor="imageUrl">URL de la imagen</Label>
            <Input
              id="imageUrl"
              type="url"
              maxLength={2048}
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://…"
            />
          </div>
        ) : (
          <div key="image-file" className="space-y-2">
            <Label htmlFor="imageFile">
              Archivo JPG, PNG o WebP (hasta 5 MB)
            </Label>
            <Input
              id="imageFile"
              type="file"
              accept={imageMimeTypes.join(",")}
              onChange={(event) => {
                const selected = event.target.files?.[0] ?? null;
                setFilePreview("");
                if (selected && !imageFileSchema.safeParse(selected).success) {
                  event.target.value = "";
                  setFile(null);
                  setMessage(
                    "Selecciona una imagen JPG, PNG o WebP de hasta 5 MB.",
                  );
                } else {
                  setFile(selected);
                  setFilePreview(selected ? URL.createObjectURL(selected) : "");
                  setMessage("");
                }
              }}
            />
          </div>
        )}
        {preview && (
          <PropertyImage
            src={preview}
            alt="Vista previa de la propiedad"
            invalidLabel="No se pudo cargar la vista previa"
            className="aspect-video max-w-sm rounded-lg"
          />
        )}
      </fieldset>
      {message && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {message}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending
          ? "Guardando…"
          : initial
            ? "Guardar cambios"
            : "Crear borrador"}
      </Button>
    </form>
  );
}
