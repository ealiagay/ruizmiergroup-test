"use client";

import { useEffect, useRef } from "react";
import { notify } from "@/components/feedback/toast";

export function LogoutNotice() {
  const shown = useRef(false);
  useEffect(() => {
    if (shown.current) return;
    shown.current = true;
    const url = new URL(window.location.href);
    url.searchParams.delete("logout");
    window.history.replaceState(window.history.state, "", url);
    notify({ title: "Sesión cerrada", type: "success", duration: 4000 });
  }, []);
  return null;
}
