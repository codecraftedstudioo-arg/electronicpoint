"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import { filterProducts } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";

const PAGE_SIZE = 24;

type ProductGridProps = {
  products: Product[];
  showFilters?: boolean;
};

export function ProductGrid({ products, showFilters = true }: ProductGridProps) {
  const [search, setSearch] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<"price-asc" | "price-desc" | "name">("name");
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () => filterProducts(products, { search, inStockOnly, sort }),
    [products, search, inStockOnly, sort],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const resetPage = () => setPage(1);

  return (
    <div>
      {showFilters && (
        <div className="theme-surface mb-6 flex flex-col gap-3 rounded-xl border border-ep-border bg-ep-surface p-4 shadow-ep-card sm:flex-row sm:items-center">
          <input
            type="search"
            placeholder="Buscar producto..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              resetPage();
            }}
            className="ep-input flex-1 px-4 py-2.5 text-sm"
          />
          <label className="flex items-center gap-2 text-sm text-ep-muted">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => {
                setInStockOnly(e.target.checked);
                resetPage();
              }}
              className="accent-ep-green"
            />
            Solo con stock
          </label>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as "price-asc" | "price-desc" | "name");
              resetPage();
            }}
            className="ep-input px-3 py-2.5 text-sm"
          >
            <option value="name">Nombre</option>
            <option value="price-asc">Precio ↑</option>
            <option value="price-desc">Precio ↓</option>
          </select>
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="py-16 text-center text-ep-muted">
          No hay productos que coincidan con tu búsqueda.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {paginated.map((product, i) => (
              <ProductCard key={product.slug} product={product} index={i} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-ep-border px-4 py-2 text-sm text-ep-text transition-colors hover:bg-ep-hover disabled:opacity-40"
              >
                Anterior
              </button>
              <span className="text-sm text-ep-muted">
                Página {currentPage} de {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-ep-border px-4 py-2 text-sm text-ep-text transition-colors hover:bg-ep-hover disabled:opacity-40"
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
