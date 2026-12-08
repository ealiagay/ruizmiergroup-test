import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "./button";

export function PaginationLinks({
  page,
  pages,
  href,
}: {
  page: number;
  pages: number;
  href: (page: number) => string;
}) {
  if (pages < 2) return null;

  const numbers = [...new Set([1, page - 1, page, page + 1, pages])]
    .filter((number) => number >= 1 && number <= pages)
    .sort((a, b) => a - b);

  return (
    <nav
      aria-label="Paginación"
      className="flex flex-wrap items-center justify-center gap-1.5"
    >
      {page > 1 && (
        <Link
          href={href(page - 1)}
          aria-label="Página anterior"
          className={buttonVariants({ variant: "outline", size: "icon" })}
        >
          <ChevronLeft aria-hidden="true" />
        </Link>
      )}
      {numbers.map((number, index) => (
        <span key={number} className="flex items-center gap-1.5">
          {index > 0 && number - numbers[index - 1] > 1 && (
            <span aria-hidden="true" className="px-1">
              …
            </span>
          )}
          <Link
            href={href(number)}
            aria-label={`Página ${number}`}
            aria-current={number === page ? "page" : undefined}
            className={buttonVariants({
              variant: number === page ? "default" : "outline",
              size: "icon",
            })}
          >
            {number}
          </Link>
        </span>
      ))}
      {page < pages && (
        <Link
          href={href(page + 1)}
          aria-label="Página siguiente"
          className={buttonVariants({ variant: "outline", size: "icon" })}
        >
          <ChevronRight aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}
