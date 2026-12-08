import { PaginationLinks } from "@/components/ui/pagination-links";
import type { PropertyStatus } from "@/modules/properties/presentation";
import { type PropertyCardData } from "./property-card";
import { PropertyFilters } from "./property-filters";
import { PropertyGallery } from "./property-gallery";

type ListProps = {
  path: string;
  items: PropertyCardData[];
  page: number;
  pages: number;
  total: number;
  search: string;
  category: number;
  status?: PropertyStatus;
  categories: { id: number; name: string }[];
};

export function PropertyList({
  path,
  items,
  page,
  pages,
  total,
  search,
  category,
  status,
  categories,
}: ListProps) {
  function pageHref(number: number) {
    const query = new URLSearchParams({ page: String(number) });
    if (search) query.set("q", search);
    if (category) query.set("category", String(category));
    if (status) query.set("status", status);
    return path + "?" + query;
  }
  return (
    <div className="space-y-5">
      <PropertyFilters
        path={path}
        search={search}
        category={category}
        categories={categories}
        statuses={{ selected: status }}
      />
      <PropertyGallery
        items={items}
        panel
        total={total}
        returnUrl={pageHref(page)}
      />
      <PaginationLinks page={page} pages={pages} href={pageHref} />
    </div>
  );
}
