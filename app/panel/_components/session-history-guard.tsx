"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function SessionHistoryGuard({ children }: { children: ReactNode }) {
  const element = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function hideOnSave(event: PageTransitionEvent) {
      if (event.persisted && element.current) element.current.hidden = true;
    }

    function checkOnRestore(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }

    window.addEventListener("pagehide", hideOnSave);
    window.addEventListener("pageshow", checkOnRestore);
    return () => {
      window.removeEventListener("pagehide", hideOnSave);
      window.removeEventListener("pageshow", checkOnRestore);
    };
  }, []);

  return <div ref={element}>{children}</div>;
}
