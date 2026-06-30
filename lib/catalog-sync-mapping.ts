import {
  ACCESORIOS_SUBCATEGORIES,
  getAccesoriosSubcategoryDef,
  LEGACY_ACCESORIOS_SLUG_ALIASES,
  resolveAccesoriosSubSlug,
} from "@/lib/accesorios-catalog";
import {
  isAuricularProduct,
  TRUSTED_AURICULARES_LISTING_PATHS,
} from "@/lib/auriculares-catalog";
import { isAutoProduct } from "@/lib/auto-catalog";
import {
  IPHONE_USADOS_SUBCATEGORIES,
  productMatchesIPhoneUsadosSubcategory,
} from "@/lib/iphone-usados-catalog";
import type { Product } from "@/lib/types";
import {
  extractBatteryFromName,
  normalizeProductName,
  type ReferenceProductDetail,
} from "@/lib/reference-product-parser";

const LEGACY_ACCESORIOS_LISTING_PATHS = [
  "/accesorios1/auriculares2/",
  "/accesorios1/de-auto/",
  "/accesorios1/anker/",
  "/accesorios1/belkin/",
  "/accesorios1/ldnio/",
  "/accesorios1/samsung/",
  "/accesorios1/xiaomi/",
  "/accesorios1/artscase/",
];

export type ProductTaxonomy = {
  categorySlug: string;
  subcategory: string | null;
  battery: number | null;
};

export function buildListingPaths(): string[] {
  const paths = new Set<string>();

  paths.add("/iphone-usados/");
  for (const sub of IPHONE_USADOS_SUBCATEGORIES) {
    paths.add(`/iphone-usados/${sub.slug}/`);
  }

  paths.add("/accesorios1/");
  for (const sub of ACCESORIOS_SUBCATEGORIES) {
    paths.add(`/accesorios1/${sub.slug}/`);
  }
  for (const legacy of LEGACY_ACCESORIOS_LISTING_PATHS) {
    paths.add(legacy);
  }

  paths.add("/apple/");
  paths.add("/auriculares/");

  return [...paths];
}

function pathSubSlug(listingPath: string, root: string): string | null {
  const match = listingPath.match(new RegExp(`^/${root}/([^/]+)/?$`));
  return match?.[1] ?? null;
}

function isIPhoneListing(sourcePaths: string[]): boolean {
  return sourcePaths.some((p) => p.startsWith("/iphone-usados"));
}

function isAppleListing(sourcePaths: string[]): boolean {
  return sourcePaths.some((p) => p === "/apple/" || p === "/accesorios1/apple/");
}

function isAuricularesListing(sourcePaths: string[]): boolean {
  return sourcePaths.some((p) =>
    (TRUSTED_AURICULARES_LISTING_PATHS as readonly string[]).includes(p),
  );
}

function resolveIPhoneSubcategory(detail: ReferenceProductDetail): string | null {
  const pseudoProduct: Product = {
    slug: detail.slug,
    name: detail.name,
    price: detail.price,
    url: `/productos/${detail.slug}/`,
    image: null,
    discount: detail.discount,
    inStock: detail.inStock,
    freeShipping: detail.freeShipping,
    battery: extractBatteryFromName(detail.name),
    brand: detail.brand,
    categories: ["iphone-usados"],
  };

  for (const sub of IPHONE_USADOS_SUBCATEGORIES) {
    if (sub.slug === "ver-todos1") continue;
    if (productMatchesIPhoneUsadosSubcategory(pseudoProduct, sub.slug)) {
      return sub.title;
    }
  }
  return null;
}

function resolveAccesoriosSubcategoryFromPaths(
  sourcePaths: string[],
): string | null {
  for (const path of sourcePaths) {
    const raw = pathSubSlug(path, "accesorios1");
    if (!raw || raw === "accesorios1") continue;
    const slug = resolveAccesoriosSubSlug(raw) ?? raw;
    const def = getAccesoriosSubcategoryDef(slug);
    if (!def) continue;
    if (def.filter.type === "heuristic" && def.filter.subcategory) {
      return def.filter.subcategory;
    }
    return def.slug;
  }
  return null;
}

export function inferAccesoriosSubcategoryFromName(
  name: string,
  slug?: string,
): string | null {
  if (isAutoProduct({ name, slug: slug ?? "", subcategory: undefined })) {
    return "auto";
  }

  const normalized = normalizeProductName(name);
  for (const sub of ACCESORIOS_SUBCATEGORIES) {
    if (sub.filter.type !== "heuristic") continue;
    const keywords = sub.filter.keywords;
    if (keywords.length === 0) continue;
    const hit = keywords.some((k) => normalized.includes(k.toLowerCase()));
    const excluded =
      sub.filter.excludeKeywords?.some((k) =>
        normalized.includes(k.toLowerCase()),
      ) ?? false;
    if (hit && !excluded) {
      return sub.filter.subcategory ?? sub.slug;
    }
  }
  return null;
}

export function resolveProductTaxonomy(
  detail: ReferenceProductDetail,
  sourcePaths: string[],
): ProductTaxonomy {
  const battery = extractBatteryFromName(detail.name);

  if (battery != null || isIPhoneListing(sourcePaths)) {
    return {
      categorySlug: "iphone-usados",
      subcategory: resolveIPhoneSubcategory(detail),
      battery,
    };
  }

  if (isAuricularesListing(sourcePaths) && isAuricularProduct(detail.name, detail.slug)) {
    return {
      categorySlug: "auriculares",
      subcategory: "auriculares",
      battery: null,
    };
  }

  if (isAppleListing(sourcePaths)) {
    return {
      categorySlug: "apple",
      subcategory: "apple",
      battery: null,
    };
  }

  const fromPath = resolveAccesoriosSubcategoryFromPaths(sourcePaths);
  const fromName = inferAccesoriosSubcategoryFromName(detail.name, detail.slug);

  if (
    sourcePaths.some((p) => p === "/accesorios1/de-auto/") ||
    fromName === "auto"
  ) {
    return {
      categorySlug: "accesorios1",
      subcategory: "auto",
      battery: null,
    };
  }

  return {
    categorySlug: "accesorios1",
    subcategory: fromPath ?? fromName,
    battery: null,
  };
}

export function listingPathLabel(path: string): string {
  const iphone = pathSubSlug(path, "iphone-usados");
  if (iphone) return `iphone-usados/${iphone}`;
  const acc = pathSubSlug(path, "accesorios1");
  if (acc) {
    const resolved = LEGACY_ACCESORIOS_SLUG_ALIASES[acc] ?? acc;
    return `accesorios1/${resolved}`;
  }
  return path.replace(/^\/|\/$/g, "");
}
