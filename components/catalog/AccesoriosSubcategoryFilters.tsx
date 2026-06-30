import Link from "next/link";
import type { AccesoriosSubcategoryDef } from "@/lib/accesorios-catalog";

type AccesoriosSubcategoryFiltersProps = {
  subcategories: AccesoriosSubcategoryDef[];
  activeSlug?: string;
  basePath?: string;
  productCounts?: Record<string, number>;
};

function chipClass(active: boolean) {
  return `shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
    active
      ? "border-ep-green bg-ep-green/15 text-ep-green"
      : "border-ep-border bg-ep-surface text-ep-text hover:border-ep-green/40 hover:text-ep-green"
  }`;
}

export function AccesoriosSubcategoryFilters({
  subcategories,
  activeSlug,
  basePath = "/accesorios1",
  productCounts,
}: AccesoriosSubcategoryFiltersProps) {
  return (
    <div className="mb-8">
      <p className="mb-3 text-xs uppercase tracking-wider text-ep-muted">
        Filtrar por subcategoría
      </p>
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        <Link href={`${basePath}/`} className={chipClass(!activeSlug)}>
          Todos
        </Link>
        {subcategories.map((sub) => {
          const count = productCounts?.[sub.slug];
          return (
            <Link
              key={sub.slug}
              href={`${basePath}/${sub.slug}/`}
              className={chipClass(activeSlug === sub.slug)}
            >
              {sub.title}
              {count != null && (
                <span className="ml-1.5 font-mono text-xs opacity-80">({count})</span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
