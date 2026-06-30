"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AdminButton,
  AdminCard,
  AdminInput,
  AdminPageHeader,
  AdminProductThumb,
  AdminSelect,
} from "@/components/admin/AdminUI";
import { formatPriceARS } from "@/lib/format";
import {
  ADMIN_PRODUCTS_PAGE_SIZE,
  DEFAULT_PRODUCT_FILTERS,
  filterProducts,
  getStockBucket,
  hasActiveFilters,
  paginate,
  sortProducts,
  stockBucketLabel,
  totalPages,
  type AdminProductRow,
  type ColumnSort,
  type ProductFilterState,
  type SortField,
} from "@/lib/admin-product-filters";

type Category = { id: string; title: string; slug: string };

const SORT_PRESETS = [
  { value: "newest", label: "Más recientes" },
  { value: "oldest", label: "Más antiguos" },
  { value: "price_desc", label: "Precio mayor a menor" },
  { value: "price_asc", label: "Precio menor a mayor" },
  { value: "name_asc", label: "Nombre A-Z" },
  { value: "name_desc", label: "Nombre Z-A" },
  { value: "stock_desc", label: "Stock (mayor)" },
  { value: "stock_asc", label: "Stock (menor)" },
] as const;

const SORTABLE_COLUMNS: { field: SortField; label: string }[] = [
  { field: "name", label: "Nombre" },
  { field: "brand", label: "Marca" },
  { field: "category", label: "Categoría" },
  { field: "price", label: "Precio" },
  { field: "stock", label: "Stock" },
  { field: "status", label: "Estado" },
];

function SortIndicator({
  field,
  columnSort,
}: {
  field: SortField;
  columnSort: ColumnSort | null;
}) {
  if (columnSort?.field !== field) {
    return <span className="ml-1 text-ep-muted/40">↕</span>;
  }
  return (
    <span className="ml-1 text-ep-green">
      {columnSort.dir === "asc" ? "↑" : "↓"}
    </span>
  );
}

export function AdminProductsPanel() {
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<ProductFilterState>(DEFAULT_PRODUCT_FILTERS);
  const [columnSort, setColumnSort] = useState<ColumnSort | null>(null);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkCategory, setBulkCategory] = useState("");
  const [bulkBrand, setBulkBrand] = useState("");
  const [bulkStock, setBulkStock] = useState("");
  const [bulkPercent, setBulkPercent] = useState("");
  const [busy, setBusy] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const loadProducts = useCallback(() => {
    setLoading(true);
    fetch("/api/admin/products")
      .then((r) => r.json())
      .then((data) => setProducts(data))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadProducts();
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then(setCategories);
  }, [loadProducts]);

  const brands = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) {
      if (p.brand?.trim()) set.add(p.brand.trim());
    }
    return [...set].sort((a, b) => a.localeCompare(b, "es"));
  }, [products]);

  const filtered = useMemo(
    () => sortProducts(filterProducts(products, filters), filters.sortPreset, columnSort),
    [products, filters, columnSort],
  );

  const pages = totalPages(filtered.length, ADMIN_PRODUCTS_PAGE_SIZE);
  const pageItems = useMemo(
    () => paginate(filtered, page, ADMIN_PRODUCTS_PAGE_SIZE),
    [filtered, page],
  );

  useEffect(() => {
    setPage(1);
  }, [filters, columnSort]);

  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages]);

  const allPageSelected =
    pageItems.length > 0 && pageItems.every((p) => selected.has(p.id));

  const patchFilters = (patch: Partial<ProductFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const clearFilters = () => {
    setFilters(DEFAULT_PRODUCT_FILTERS);
    setColumnSort(null);
  };

  const toggleColumnSort = (field: SortField) => {
    setColumnSort((prev) => {
      if (prev?.field === field) {
        return { field, dir: prev.dir === "asc" ? "desc" : "asc" };
      }
      return { field, dir: "asc" };
    });
    patchFilters({ sortPreset: "newest" });
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectPage = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        for (const p of pageItems) next.delete(p.id);
      } else {
        for (const p of pageItems) next.add(p.id);
      }
      return next;
    });
  };

  const runBulk = async (
    action: string,
    payload: Record<string, unknown> = {},
  ) => {
    const ids = [...selected];
    if (ids.length === 0) return;

    setBusy(true);
    try {
      const res = await fetch("/api/admin/products/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ids, payload }),
      });
      if (!res.ok) {
        const err = await res.json();
        alert(err.error ?? "Error en acción masiva");
        return;
      }
      setSelected(new Set());
      loadProducts();
    } finally {
      setBusy(false);
    }
  };

  const deleteOne = async (id: string) => {
    if (!window.confirm("¿Eliminar este producto?")) return;
    setBusy(true);
    try {
      await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      loadProducts();
    } finally {
      setBusy(false);
    }
  };

  const duplicateOne = async (id: string) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/products/${id}`);
      const p = await res.json();
      const copyRes = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${p.name} (copia)`,
          slug: `${p.slug}-copia-${Date.now().toString(36)}`,
          description: p.description,
          specifications: p.specifications,
          price: p.price,
          compareAtPrice: p.compareAtPrice,
          discount: p.discount,
          inStock: p.inStock,
          stock: p.stock,
          freeShipping: p.freeShipping,
          battery: p.battery,
          brand: p.brand,
          featured: false,
          active: p.active,
          subcategory: p.subcategory,
          categoryId: p.categoryId,
          images: p.images.map((img: { url: string }) => img.url),
        }),
      });
      if (!copyRes.ok) {
        alert("No se pudo duplicar el producto");
        return;
      }
      loadProducts();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Productos"
        description="Gestioná el catálogo de la tienda"
        actions={
          <Link href="/admin/products/new">
            <AdminButton>+ Nuevo producto</AdminButton>
          </Link>
        }
      />

      <div className="sticky top-0 z-20 -mx-6 mb-4 border-b border-ep-border bg-ep-bg/95 px-6 py-4 backdrop-blur lg:-mx-10 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <AdminButton
            type="button"
            variant="secondary"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
          >
            Filtrar
            {hasActiveFilters(filters) && (
              <span className="ml-2 inline-flex h-2 w-2 rounded-full bg-ep-green" />
            )}
            <span className="ml-1 text-ep-muted">{filtersOpen ? "▲" : "▼"}</span>
          </AdminButton>

          <p className="text-sm text-ep-muted">
            {loading
              ? "Cargando…"
              : `${filtered.length} producto${filtered.length === 1 ? "" : "s"} encontrado${filtered.length === 1 ? "" : "s"}`}
            {filtered.length !== products.length && (
              <span className="text-ep-muted/70">
                {" "}
                (de {products.length} total)
              </span>
            )}
          </p>
        </div>

        {filtersOpen && (
          <div className="mt-4 space-y-4 border-t border-ep-border pt-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <label className="block flex-1 text-sm">
                <span className="text-ep-muted">Buscar productos</span>
                <input
                  type="search"
                  value={filters.search}
                  onChange={(e) => patchFilters({ search: e.target.value })}
                  placeholder="Nombre, modelo, marca, categoría o SKU (slug)…"
                  className="ep-input mt-1 w-full px-3 py-2 text-sm"
                />
              </label>
              <div className="flex shrink-0 gap-2">
                {hasActiveFilters(filters) && (
                  <AdminButton type="button" variant="ghost" onClick={clearFilters}>
                    Limpiar filtros
                  </AdminButton>
                )}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <AdminSelect
              label="Categoría"
              value={filters.categoryId}
              onChange={(e) => patchFilters({ categoryId: e.target.value })}
            >
              <option value="">Todas</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </AdminSelect>

            <AdminSelect
              label="Marca"
              value={filters.brand}
              onChange={(e) => patchFilters({ brand: e.target.value })}
            >
              <option value="">Todas</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </AdminSelect>

            <AdminInput
              label="Precio mín."
              type="number"
              min={0}
              value={filters.priceMin}
              onChange={(e) => patchFilters({ priceMin: e.target.value })}
              placeholder="0"
            />

            <AdminInput
              label="Precio máx."
              type="number"
              min={0}
              value={filters.priceMax}
              onChange={(e) => patchFilters({ priceMax: e.target.value })}
              placeholder="Sin límite"
            />

            <AdminSelect
              label="Stock"
              value={filters.stock}
              onChange={(e) =>
                patchFilters({
                  stock: e.target.value as ProductFilterState["stock"],
                })
              }
            >
              <option value="all">Todos</option>
              <option value="in_stock">En stock</option>
              <option value="low_stock">Poco stock</option>
              <option value="out_of_stock">Sin stock</option>
            </AdminSelect>

            <AdminSelect
              label="Visibilidad"
              value={filters.visibility}
              onChange={(e) =>
                patchFilters({
                  visibility: e.target.value as ProductFilterState["visibility"],
                })
              }
            >
              <option value="all">Todos</option>
              <option value="visible">Visibles</option>
              <option value="hidden">Ocultos</option>
            </AdminSelect>
          </div>

            <div className="sm:max-w-xs">
              <AdminSelect
                label="Ordenar por"
                value={filters.sortPreset}
                onChange={(e) => {
                  patchFilters({ sortPreset: e.target.value });
                  setColumnSort(null);
                }}
              >
                {SORT_PRESETS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </AdminSelect>
            </div>
          </div>
        )}
      </div>

      {selected.size > 0 && (
        <div className="mb-4 rounded-xl border border-ep-green/30 bg-ep-green/10 p-4">
          <p className="mb-3 text-sm font-medium text-ep-text">
            {selected.size} producto{selected.size === 1 ? "" : "s"} seleccionado
            {selected.size === 1 ? "" : "s"}
          </p>
          <div className="flex flex-col gap-3 xl:flex-row xl:flex-wrap xl:items-end">
            <AdminButton
              type="button"
              variant="danger"
              size="sm"
              disabled={busy}
              onClick={() => {
                if (
                  window.confirm(
                    `¿Eliminar ${selected.size} producto(s)? Esta acción no se puede deshacer.`,
                  )
                ) {
                  runBulk("delete");
                }
              }}
            >
              Eliminar
            </AdminButton>

            <div className="flex flex-wrap items-end gap-2">
              <AdminSelect
                label="Categoría"
                value={bulkCategory}
                onChange={(e) => setBulkCategory(e.target.value)}
                className="min-w-[160px]"
              >
                <option value="">Elegir…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </AdminSelect>
              <AdminButton
                type="button"
                size="sm"
                variant="secondary"
                disabled={busy || !bulkCategory}
                onClick={() => runBulk("setCategory", { categoryId: bulkCategory })}
              >
                Aplicar
              </AdminButton>
            </div>

            <div className="flex flex-wrap items-end gap-2">
              <AdminInput
                label="Marca"
                value={bulkBrand}
                onChange={(e) => setBulkBrand(e.target.value)}
                placeholder="Nueva marca"
                className="min-w-[140px]"
              />
              <AdminButton
                type="button"
                size="sm"
                variant="secondary"
                disabled={busy}
                onClick={() => runBulk("setBrand", { brand: bulkBrand })}
              >
                Aplicar
              </AdminButton>
            </div>

            <div className="flex flex-wrap gap-2">
              <AdminButton
                type="button"
                size="sm"
                variant="secondary"
                disabled={busy}
                onClick={() => runBulk("setActive", { active: true })}
              >
                Mostrar
              </AdminButton>
              <AdminButton
                type="button"
                size="sm"
                variant="secondary"
                disabled={busy}
                onClick={() => runBulk("setActive", { active: false })}
              >
                Ocultar
              </AdminButton>
            </div>

            <div className="flex flex-wrap items-end gap-2">
              <AdminInput
                label="Stock"
                type="number"
                min={0}
                value={bulkStock}
                onChange={(e) => setBulkStock(e.target.value)}
                className="w-24"
              />
              <AdminButton
                type="button"
                size="sm"
                variant="secondary"
                disabled={busy || bulkStock === ""}
                onClick={() =>
                  runBulk("setStock", { stock: Number(bulkStock) })
                }
              >
                Actualizar stock
              </AdminButton>
            </div>

            <div className="flex flex-wrap items-end gap-2">
              <AdminInput
                label="Precio %"
                type="number"
                value={bulkPercent}
                onChange={(e) => setBulkPercent(e.target.value)}
                placeholder="ej. 10 o -5"
                className="w-28"
              />
              <AdminButton
                type="button"
                size="sm"
                variant="secondary"
                disabled={busy || bulkPercent === ""}
                onClick={() =>
                  runBulk("adjustPricePercent", {
                    percent: Number(bulkPercent),
                  })
                }
              >
                Aplicar %
              </AdminButton>
            </div>

            <AdminButton
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setSelected(new Set())}
            >
              Cancelar selección
            </AdminButton>
          </div>
        </div>
      )}

      <AdminCard className="overflow-x-auto p-0">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead>
            <tr className="border-b border-ep-border text-ep-muted">
              <th className="w-10 p-4">
                <input
                  type="checkbox"
                  className="accent-ep-green"
                  checked={allPageSelected}
                  onChange={toggleSelectPage}
                  aria-label="Seleccionar página"
                />
              </th>
              <th className="w-16 p-4">Imagen</th>
              {SORTABLE_COLUMNS.map((col) => (
                <th key={col.field} className="p-4">
                  <button
                    type="button"
                    onClick={() => toggleColumnSort(col.field)}
                    className="inline-flex items-center font-medium transition-colors hover:text-ep-text"
                  >
                    {col.label}
                    <SortIndicator field={col.field} columnSort={columnSort} />
                  </button>
                </th>
              ))}
              <th className="p-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="p-8 text-center text-ep-muted">
                  Cargando productos…
                </td>
              </tr>
            ) : pageItems.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-8 text-center text-ep-muted">
                  No hay productos que coincidan con los filtros.
                </td>
              </tr>
            ) : (
              pageItems.map((p) => {
                const cover = p.images[0]?.url ?? null;
                const bucket = getStockBucket(p);

                return (
                  <tr
                    key={p.id}
                    className={`border-b border-ep-border/50 ${selected.has(p.id) ? "bg-ep-green/5" : ""}`}
                  >
                    <td className="p-4">
                      <input
                        type="checkbox"
                        className="accent-ep-green"
                        checked={selected.has(p.id)}
                        onChange={() => toggleSelect(p.id)}
                        aria-label={`Seleccionar ${p.name}`}
                      />
                    </td>
                    <td className="p-4">
                      <AdminProductThumb src={cover} name={p.name} size="sm" />
                    </td>
                    <td className="p-4">
                      <p className="font-medium text-ep-text">{p.name}</p>
                      <p className="text-xs text-ep-muted">{p.slug}</p>
                      {!cover && (
                        <p className="mt-1 text-xs text-ep-red">Agregar imagen</p>
                      )}
                    </td>
                    <td className="p-4 text-ep-muted">{p.brand ?? "—"}</td>
                    <td className="p-4">{p.category.title}</td>
                    <td className="p-4 font-mono">{formatPriceARS(p.price)}</td>
                    <td className="p-4 font-mono">{p.stock}</td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1">
                        <span
                          className={`w-fit rounded px-2 py-0.5 text-xs ${
                            !p.active
                              ? "bg-ep-red/20 text-ep-red"
                              : bucket === "out_of_stock"
                                ? "bg-ep-red/20 text-ep-red"
                                : bucket === "low_stock"
                                  ? "bg-amber-500/20 text-amber-400"
                                  : "bg-ep-green/20 text-ep-green"
                          }`}
                        >
                          {!p.active
                            ? "Oculto"
                            : bucket === "out_of_stock"
                              ? "Sin stock"
                              : stockBucketLabel(bucket)}
                        </span>
                        {p.featured && (
                          <span className="text-xs text-ep-green">★ Destacado</span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap justify-end gap-2">
                        <Link
                          href={`/admin/products/${p.id}`}
                          className="text-ep-green hover:underline"
                        >
                          Editar
                        </Link>
                        <button
                          type="button"
                          className="text-ep-muted hover:text-ep-text"
                          disabled={busy}
                          onClick={() => duplicateOne(p.id)}
                        >
                          Duplicar
                        </button>
                        <button
                          type="button"
                          className="text-ep-red hover:underline"
                          disabled={busy}
                          onClick={() => deleteOne(p.id)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {filtered.length > ADMIN_PRODUCTS_PAGE_SIZE && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-ep-border px-4 py-4 sm:flex-row">
            <p className="text-xs text-ep-muted">
              Página {page} de {pages}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <AdminButton
                type="button"
                size="sm"
                variant="ghost"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                ← Anterior
              </AdminButton>
              <AdminButton
                type="button"
                size="sm"
                variant="ghost"
                disabled={page >= pages}
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
              >
                Siguiente →
              </AdminButton>
            </div>
          </div>
        )}
      </AdminCard>
    </div>
  );
}
