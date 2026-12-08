import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PortalBrand } from "@/components/portal-brand";
import { Card, CardContent } from "@/components/ui/card";
import { LoginForm } from "./_components/login-form";
import { LogoutNotice } from "./_components/logout-notice";
import { RestoreSession } from "./_components/restore-session";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="flex min-h-svh flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-5 py-4 sm:px-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <PortalBrand />
          <Link
            href="/"
            className="rounded-md px-2 py-1 text-sm font-medium text-primary hover:underline"
          >
            Volver al catálogo
          </Link>
        </div>
      </header>
      <div className="grid flex-1 place-items-center px-5 py-12">
        <Card className="w-full max-w-md border-slate-200 bg-white shadow-[0_18px_60px_-36px_#1e3a5f40]">
          <CardContent className="px-6 py-4 sm:px-9 sm:py-6">
            <div className="mb-7">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Inicia sesión
              </h1>
            </div>
            <Suspense
              fallback={
                <p role="status" className="text-sm text-muted-foreground">
                  Cargando acceso…
                </p>
              }
            >
              <LoginContent searchParams={searchParams} />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

async function LoginContent({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const { renew, logout } = await searchParams;
  if (renew === "1")
    return (
      <RestoreSession>
        <LoginForm />
      </RestoreSession>
    );
  return (
    <>
      {logout === "1" && <LogoutNotice />}
      <LoginForm />
    </>
  );
}
