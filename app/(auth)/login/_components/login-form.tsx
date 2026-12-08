"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema } from "@/modules/auth/login-schema";

type FieldErrors = { email?: string[]; password?: string[] };

export function LoginForm() {
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    setMessage("");
    const form = new FormData(event.currentTarget);
    const parsed = loginSchema.safeParse({
      email: form.get("email"),
      password: form.get("password"),
    });

    if (!parsed.success) {
      const { fieldErrors } = parsed.error.flatten();
      setFieldErrors(fieldErrors);
      const firstInvalid = fieldErrors.email ? "email" : "password";
      event.currentTarget
        .querySelector<HTMLInputElement>(`#${firstInvalid}`)
        ?.focus();
      return;
    }

    setFieldErrors({});
    setPending(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setMessage(result?.message || "No se pudo iniciar sesión.");
        setPending(false);
        return;
      }

      window.location.replace("/panel");
    } catch {
      setMessage("No se pudo conectar. Inténtalo nuevamente.");
      setPending(false);
    }
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">Correo electrónico</Label>
        <Input
          id="email"
          name="email"
          autoComplete="username"
          type="email"
          required
          maxLength={254}
          placeholder="tu@correo.com"
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? "email-error" : undefined}
          className="h-11"
          onChange={() =>
            setFieldErrors((errors) => ({ ...errors, email: undefined }))
          }
        />
        {fieldErrors.email && (
          <p id="email-error" className="text-sm text-red-700">
            {fieldErrors.email[0]}
          </p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Contraseña</Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            autoComplete="current-password"
            type={showPassword ? "text" : "password"}
            required
            maxLength={256}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? "password-error" : undefined
            }
            className="h-11 pr-11"
            onChange={() =>
              setFieldErrors((errors) => ({ ...errors, password: undefined }))
            }
          />
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={
              showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
            }
            className="absolute top-1/2 right-1.5 -translate-y-1/2 text-slate-600"
            onClick={() => setShowPassword((visible) => !visible)}
          >
            {showPassword ? (
              <EyeOff aria-hidden="true" />
            ) : (
              <Eye aria-hidden="true" />
            )}
          </Button>
        </div>
        {fieldErrors.password && (
          <p id="password-error" className="text-sm text-red-700">
            {fieldErrors.password[0]}
          </p>
        )}
      </div>
      {message && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
        >
          {message}
        </p>
      )}
      <Button type="submit" disabled={pending} className="h-11 w-full">
        {pending ? (
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        ) : (
          <ArrowRight aria-hidden="true" />
        )}
        {pending ? "Ingresando…" : "Iniciar sesión"}
      </Button>
    </form>
  );
}
