"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function RestoreSession({ children }: { children: ReactNode }) {
  const attempt = useRef<Promise<Response> | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    let active = true;
    attempt.current ??= fetch("/api/auth/refresh", { method: "POST" });
    attempt.current
      .then((response) => {
        if (!active) return;
        if (response.ok) window.location.replace("/panel");
        else setShowForm(true);
      })
      .catch(() => {
        if (active) setShowForm(true);
      });

    return () => {
      active = false;
    };
  }, []);

  return showForm ? (
    children
  ) : (
    <p role="status" className="text-sm text-muted-foreground">
      Comprobando sesión…
    </p>
  );
}
