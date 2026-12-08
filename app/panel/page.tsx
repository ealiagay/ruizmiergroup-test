import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck, UserRound } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { getAuthenticatedUser } from "@/modules/auth/authorization";

export const instant = false;

export const metadata: Metadata = { title: "Panel" };

const roleNames: Record<string, string> = {
  AGENT: "Agente",
  SUPERVISOR: "Supervisor",
};

export default async function PanelPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login?renew=1");

  const role = roleNames[user.role] ?? user.role;
  const fullName = [user.name, user.lastName].filter(Boolean).join(" ");

  return (
    <section className="mx-auto max-w-5xl">
      <div className="border-b border-slate-200 pb-7">
        <p className="mb-2 text-sm font-medium text-primary">
          Panel inmobiliario
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Hola, {user.name}
        </h1>
      </div>
      <div className="mt-7 grid gap-4 lg:grid-cols-2">
        <Card className="bg-white">
          <CardContent className="flex min-w-0 items-start gap-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/8 text-primary">
              <UserRound aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-medium text-muted-foreground">
                Tu cuenta
              </h2>
              <p className="mt-1 font-semibold">{fullName}</p>
              <p className="mt-0.5 break-all text-sm text-muted-foreground">
                {user.email}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="flex items-start gap-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
              <ShieldCheck aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 className="text-sm font-medium text-muted-foreground">
                Rol de acceso
              </h2>
              <p className="mt-1 font-semibold">{role}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
