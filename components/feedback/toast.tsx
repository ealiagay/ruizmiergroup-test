"use client";

import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const variants = {
  success: {
    icon: CircleCheck,
    color: "text-emerald-700",
    bar: "bg-emerald-500",
  },
  info: { icon: Info, color: "text-blue-700", bar: "bg-blue-500" },
  warning: {
    icon: TriangleAlert,
    color: "text-amber-700",
    bar: "bg-amber-500",
  },
  error: { icon: CircleAlert, color: "text-red-700", bar: "bg-red-500" },
};

type Notice = {
  title: string;
  description?: string;
  type?: keyof typeof variants;
  duration?: number;
};

export function notify({
  title,
  description,
  type = "info",
  duration = 4000,
}: Notice) {
  const persistent = duration === 0;
  const { icon: Icon, color, bar } = variants[type];

  return toast.custom(
    (id) => (
      <div className="notification-toast relative w-full overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-950 shadow-lg">
        <div className="flex items-start gap-3 p-4">
          <Icon
            aria-hidden="true"
            className={`mt-0.5 size-5 shrink-0 ${color}`}
          />
          <div
            role={type === "error" ? "alert" : "status"}
            className="min-w-0 flex-1"
          >
            <p className="text-sm font-semibold">{title}</p>
            {description && (
              <p className="mt-0.5 text-sm text-slate-600">{description}</p>
            )}
          </div>
          {persistent ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => toast.dismiss(id)}
            >
              Aceptar
            </Button>
          ) : (
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Cerrar aviso"
              onClick={() => toast.dismiss(id)}
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </div>
        {!persistent && (
          <div
            aria-hidden="true"
            className={`notification-timer absolute inset-x-0 bottom-0 h-1 ${bar}`}
            style={{ animationDuration: `${duration}ms` }}
            onAnimationEnd={() => toast.dismiss(id)}
          />
        )}
      </div>
    ),
    { duration: Infinity, dismissible: !persistent },
  );
}
