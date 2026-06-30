import type { Product } from "@/lib/types";
import { isAutoProduct } from "@/lib/auto-catalog";
import { isAuricularProduct } from "@/lib/auriculares-catalog";

export const ACCESORIOS_ROOT_SLUG = "accesorios1";

/** URL segment → DB category slug when they differ (unique constraint). */
export const ACCESORIOS_SUB_DB_SLUG: Record<string, string> = {
  apple: "accesorios-apple",
  auriculares: "accesorios-auriculares",
};

export type AccesoriosSubFilter =
  | {
      type: "linked-category";
      categorySlugs: string[];
      includeAppleBrandInAccesorios?: boolean;
    }
  | {
      type: "heuristic";
      subcategory?: string;
      keywords: string[];
      excludeKeywords?: string[];
    };

export type AccesoriosSubcategoryDef = {
  slug: string;
  title: string;
  description: string;
  sortOrder: number;
  filter: AccesoriosSubFilter;
};

export const ACCESORIOS_SUBCATEGORIES: AccesoriosSubcategoryDef[] = [
  {
    slug: "apple",
    title: "Apple",
    description: "Accesorios originales Apple: cargadores, cables, adaptadores y más.",
    sortOrder: 0,
    filter: {
      type: "linked-category",
      categorySlugs: ["apple"],
      includeAppleBrandInAccesorios: true,
    },
  },
  {
    slug: "auriculares",
    title: "Auriculares",
    description: "Auriculares y EarPods de todas las marcas.",
    sortOrder: 1,
    filter: { type: "linked-category", categorySlugs: ["auriculares"] },
  },
  {
    slug: "cargadores",
    title: "Cargadores",
    description: "Cargadores de pared e inalámbricos para hogar y oficina.",
    sortOrder: 2,
    filter: {
      type: "heuristic",
      subcategory: "cargadores",
      keywords: ["cargador", "charger", "boostcharge", "inalámbric", "inalambric"],
      excludeKeywords: ["cable"],
    },
  },
  {
    slug: "cables",
    title: "Cables",
    description: "Cables USB-C, Lightning y de carga rápida.",
    sortOrder: 3,
    filter: {
      type: "heuristic",
      subcategory: "cables",
      keywords: ["cable"],
    },
  },
  {
    slug: "adaptadores",
    title: "Adaptadores",
    description: "Adaptadores de audio, USB y conectividad.",
    sortOrder: 4,
    filter: {
      type: "heuristic",
      keywords: ["adaptador", "adapter", "jack"],
    },
  },
  {
    slug: "power-banks",
    title: "Power Banks",
    description: "Baterías portátiles y power banks.",
    sortOrder: 5,
    filter: {
      type: "heuristic",
      subcategory: "power-bank",
      keywords: ["power bank", "powerbank", "batería portátil", "bateria portatil"],
    },
  },
  {
    slug: "soportes",
    title: "Soportes",
    description: "Soportes para escritorio, carga y dispositivos.",
    sortOrder: 6,
    filter: {
      type: "heuristic",
      subcategory: "soportes",
      keywords: ["soporte", "holder", "mount"],
    },
  },
  {
    slug: "auto",
    title: "Auto",
    description:
      "Soportes, cargadores y accesorios diseñados para automóviles.",
    sortOrder: 7,
    filter: {
      type: "heuristic",
      subcategory: "auto",
      keywords: [],
    },
  },
  {
    slug: "smartwatch",
    title: "Smartwatch",
    description: "Relojes inteligentes y accesorios wearable.",
    sortOrder: 8,
    filter: {
      type: "heuristic",
      keywords: ["smartwatch", "watch", "reloj"],
    },
  },
  {
    slug: "hubs",
    title: "Hubs",
    description: "Hubs USB-C y concentradores.",
    sortOrder: 9,
    filter: {
      type: "heuristic",
      keywords: ["hub", "thunderbolt"],
    },
  },
];

export const ACCESORIOS_CATALOG_CATEGORY_SLUGS = [
  ACCESORIOS_ROOT_SLUG,
  "apple",
  "auriculares",
] as const;

export function getAccesoriosSubcategoryDef(
  slug: string,
): AccesoriosSubcategoryDef | undefined {
  const normalized = slug === "auriculares2" ? "auriculares" : slug;
  return ACCESORIOS_SUBCATEGORIES.find((s) => s.slug === normalized);
}

export function getAccesoriosSubcategoryDbSlug(urlSlug: string): string {
  return ACCESORIOS_SUB_DB_SLUG[urlSlug] ?? urlSlug;
}

function nameMatches(product: Product, keywords: string[]): boolean {
  const n = product.name.toLowerCase();
  return keywords.some((k) => n.includes(k.toLowerCase()));
}

function nameExcludes(product: Product, keywords: string[]): boolean {
  if (keywords.length === 0) return false;
  return nameMatches(product, keywords);
}

function matchesHeuristic(
  product: Product,
  filter: Extract<AccesoriosSubFilter, { type: "heuristic" }>,
): boolean {
  if (filter.subcategory && product.subcategory === filter.subcategory) {
    return true;
  }
  if (filter.keywords.length === 0) return false;
  if (!nameMatches(product, filter.keywords)) return false;
  if (filter.excludeKeywords && nameExcludes(product, filter.excludeKeywords)) {
    return false;
  }
  return true;
}

export function isInAccesoriosCatalog(product: Product): boolean {
  const cat = product.categories[0];
  return (ACCESORIOS_CATALOG_CATEGORY_SLUGS as readonly string[]).includes(cat);
}

export function filterProductsByAccesoriosSub(
  subSlug: string,
  catalog: Product[],
): Product[] {
  const def = getAccesoriosSubcategoryDef(subSlug);
  if (!def) return [];

  if (def.filter.type === "linked-category") {
    const { categorySlugs, includeAppleBrandInAccesorios } = def.filter;
    return catalog.filter((p) => {
      if (categorySlugs.includes(p.categories[0])) {
        if (def.slug === "auriculares") {
          return isAuricularProduct(p.name, p.slug);
        }
        return true;
      }
      if (
        includeAppleBrandInAccesorios &&
        p.categories[0] === ACCESORIOS_ROOT_SLUG &&
        p.brand?.toLowerCase() === "apple"
      ) {
        return true;
      }
      return false;
    });
  }

  const pool = catalog.filter((p) => p.categories[0] === ACCESORIOS_ROOT_SLUG);

  if (def.slug === "auto") {
    return pool.filter((p) => isAutoProduct(p));
  }

  const heuristic = def.filter;
  if (heuristic.type !== "heuristic") return [];
  return pool.filter(
    (p) => matchesHeuristic(p, heuristic) && !isAutoProduct(p),
  );
}

/** Subcategorías eliminadas: redirigen al listado general de accesorios. */
export const REMOVED_ACCESORIOS_SUB_SLUGS = new Set([
  "fundas",
  "vidrios-templados",
  "otros-accesorios",
  "mouse",
  "teclados",
  "parlantes",
]);

/** Legacy URL slugs → subcategoría activa. */
export const LEGACY_ACCESORIOS_SLUG_ALIASES: Record<string, string> = {
  auriculares2: "auriculares",
  "power-bank": "power-banks",
  "de-auto": "auto",
};

export function resolveAccesoriosSubSlug(raw?: string): string | undefined {
  if (!raw) return undefined;
  if (REMOVED_ACCESORIOS_SUB_SLUGS.has(raw)) return undefined;
  return LEGACY_ACCESORIOS_SLUG_ALIASES[raw] ?? raw;
}

export function filterLegacyBrandSub(
  subSlug: string,
  catalog: Product[],
): Product[] | null {
  const brands: Record<string, string[]> = {
    anker: ["anker"],
    belkin: ["belkin"],
    ldnio: ["ldnio"],
    samsung: ["samsung"],
    xiaomi: ["xiaomi", "redmi"],
    artscase: ["artscase"],
  };
  const keywords = brands[subSlug];
  if (!keywords) return null;
  return catalog.filter(
    (p) =>
      p.categories[0] === ACCESORIOS_ROOT_SLUG &&
      nameMatches(p, keywords),
  );
}
