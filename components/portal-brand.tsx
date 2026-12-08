import Image from "next/image";
import Link from "next/link";

export function PortalBrand() {
  return (
    <Link
      href="/"
      className="inline-flex w-fit items-center gap-2.5 rounded-md"
    >
      <Image
        src="/ruizmier-logo.png"
        width={826}
        height={909}
        alt=""
        className="h-8 w-auto"
      />
      <span className="whitespace-nowrap text-base font-bold tracking-tight text-[#123c68]">
        ruizmier<span className="font-medium text-[#16777b]">Group</span>
      </span>
    </Link>
  );
}
