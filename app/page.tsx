import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PortalBrand } from "@/components/portal-brand";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-svh flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-5 py-4 sm:px-10">
        <PortalBrand />
      </header>
      <section className="grid flex-1 content-center justify-items-center gap-6 px-5 py-12 text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Portal inmobiliario
        </h1>
        <Link href="/login" className={buttonVariants({ size: "lg" })}>
          Acceder al panel <ArrowRight aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}
