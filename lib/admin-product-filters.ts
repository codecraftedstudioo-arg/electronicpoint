export const LOW_STOCK_THRESHOLD = 5;
export const ADMIN_PRODUCTS_PAGE_SIZE = 25;

export type AdminProductRow = {
  id: string;
  name: string;
  slug: string;
  price: number | null;
  inStock: boolean;
  stock: number;
  active: boolean;
  featured: boolean;
  brand: string | null;
  subcategory: string | null;
  createdAt: string;
  updatedAt: string;
  category: { id: string; title: string; slug: string };
  images: { url: string; sortOrder: number }[];
};

export type StockFilter = "all" | "in_stock" | "low_stock" | "out_of_stock";
export type VisibilityFilter = "all" | "visible" | "hidden";

export type SortField =
  | "name"
  | "brand"
  | "category"
  | "price"
  | "stock"
  | "status"
  | "updatedAt";

export type SortDir = "asc" | "desc";

export type ColumnSort = { field: SortField; dir: SortDir };

export type ProductFilterState = {
  search: string;
  categoryId: string;
  brand: string;
  priceMin: string;
  priceMax: string;
  stock: StockFilter;
  visibility: VisibilityFilter;
  sortPreset: string;
};

export const DEFAULT_PRODUCT_FILTERS: ProductFilterState = {
  search: "",
  categoryId: "",
  brand: "",
  priceMin: "",
  priceMax: "",
  stock: "all",
  visibility: "all",
  sortPreset: "newest",
};

export function getStockBucket(product: AdminProductRow): StockFilter {
  if (!product.inStock || product.stock <= 0) return "out_of_stock";
  if (product.stock <= LOW_STOCK_THRESHOLD) return "low_stock";
  return "in_stock";
}

export function stockBucketLabel(bucket: StockFilter): string {
  switch (bucket) {
    case "in_stock":
      return "En stock";
    case "low_stock":
      return "Poco stock";
    case "out_of_stock":
      return "Sin stock";
    default:
      return "—";
  }
}

function compareNullable(a: number | null, b: number | null, dir: SortDir): number {
  const av = a ?? (dir === "asc" ? Infinity : -Infinity);
  const bv = b ?? (dir === "asc" ? Infinity : -Infinity);
  return dir === "asc" ? av - bv : bv - av;
}

function compareString(a: string, b: string, dir: SortDir): number {
  const r = a.localeCompare(b, "es", { sensitivity: "base" });
  return dir === "asc" ? r : -r;
}

function compareDate(a: string, b: string, dir: SortDir): number {
  const r = new Date(a).getTime() - new Date(b).getTime();
  return dir === "asc" ? r : -r;
}

export function sortProducts(
  products: AdminProductRow[],
  sortPreset: string,
  columnSort: ColumnSort | null,
): AdminProductRow[] {
  const arr = [...products];
  const field = columnSort?.field;
  const dir = columnSort?.dir ?? "asc";

  const byField = (f: SortField, d: SortDir) => {
    arr.sort((a, b) => {
      switch (f) {
        case "name":
          return compareString(a.name, b.name, d);
        case "brand":
          return compareString(a.brand ?? "", b.brand ?? "", d);
        case "category":
          return compareString(a.category.title, b.category.title, d);
        case "price":
          return compareNullable(a.price, b.price, d);
        case "stock":
          return d === "asc" ? a.stock - b.stock : b.stock - a.stock;
        case "status": {
          const av = a.active ? (a.inStock ? 2 : 1) : 0;
          const bv = b.active ? (b.inStock ? 2 : 1) : 0;
          return d === "asc" ? av - bv : bv - av;
        }
        case "updatedAt":
          return compareDate(a.updatedAt, b.updatedAt, d);
        default:
          return 0;
      }
    });
    return arr;
  };

  if (field) return byField(field, dir);

  switch (sortPreset) {
    case "oldest":
      return byField("updatedAt", "asc");
    case "price_desc":
      return byField("price", "desc");
    case "price_asc":
      return byField("price", "asc");
    case "name_asc":
      return byField("name", "asc");
    case "name_desc":
      return byField("name", "desc");
    case "stock_desc":
      return byField("stock", "desc");
    case "stock_asc":
      return byField("stock", "asc");
    case "newest":
    default:
      return byField("updatedAt", "desc");
  }
}

export function filterProducts(
  products: AdminProductRow[],
  filters: ProductFilterState,
): AdminProductRow[] {
  const q = filters.search.trim().toLowerCase();
  const min = filters.priceMin !== "" ? Number(filters.priceMin) : null;
  const max = filters.priceMax !== "" ? Number(filters.priceMax) : null;

  return products.filter((p) => {
    if (q) {
      const haystack = [
        p.name,
        p.subcategory ?? "",
        p.brand ?? "",
        p.category.title,
        p.slug,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (filters.categoryId && p.category.id !== filters.categoryId) return false;
    if (filters.brand && (p.brand ?? "") !== filters.brand) return false;

    if (min !== null && !Number.isNaN(min)) {
      if (p.price == null || p.price < min) return false;
    }
    if (max !== null && !Number.isNaN(max)) {
      if (p.price == null || p.price > max) return false;
    }

    if (filters.stock !== "all" && getStockBucket(p) !== filters.stock) {
      return false;
    }

    if (filters.visibility === "visible" && !p.active) return false;
    if (filters.visibility === "hidden" && p.active) return false;

    return true;
  });
}

export function hasActiveFilters(filters: ProductFilterState): boolean {
  return (
    filters.search !== "" ||
    filters.categoryId !== "" ||
    filters.brand !== "" ||
    filters.priceMin !== "" ||
    filters.priceMax !== "" ||
    filters.stock !== "all" ||
    filters.visibility !== "all" ||
    filters.sortPreset !== "newest"
  );
}

export function paginate<T>(items: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

export function totalPages(count: number, pageSize: number): number {
  return Math.max(1, Math.ceil(count / pageSize));
}
