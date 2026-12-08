import Link from "next/link";
import { Building2 } from "lucide-react";

export function PortalBrand() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-3 rounded-md font-semibold tracking-tight"
    >
      <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
        <Building2 aria-hidden="true" className="size-5" />
      </span>
      <span>Ruizmier Group</span>
    </Link>
  );
}
