import Link from "next/link";
import type { AccesoriosSubcategoryDef } from "@/lib/accesorios-catalog";

type SubcategoryGridProps = {
  subcategories: AccesoriosSubcategoryDef[];
  basePath?: string;
  productCounts?: Record<string, number>;
};

export function SubcategoryGrid({
  subcategories,
  basePath = "/accesorios1",
  productCounts,
}: SubcategoryGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
      {subcategories.map((sub) => {
        const count = productCounts?.[sub.slug];
        return (
          <Link
            key={sub.slug}
            href={`${basePath}/${sub.slug}/`}
            className="theme-surface group rounded-xl border border-ep-border bg-ep-surface p-4 shadow-ep-card transition-all hover:border-ep-green/40 hover:shadow-[0_8px_32px_rgb(0_200_83_/_0.08)] sm:p-5"
          >
            <p className="font-semibold text-ep-text group-hover:text-ep-green">
              {sub.title}
            </p>
            <p className="mt-1 line-clamp-2 text-xs text-ep-muted sm:text-sm">
              {sub.description}
            </p>
            {count != null && (
              <p className="mt-3 text-xs font-mono text-ep-green">
                {count} {count === 1 ? "producto" : "productos"}
              </p>
            )}
          </Link>
        );
      })}
    </div>
  );
}
