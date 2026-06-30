import type { Product } from "@/lib/types";
import { unstable_cache } from "next/cache";
import { filterAuricularesProducts } from "@/lib/auriculares-catalog";
import { prisma } from "@/lib/db";
import { mapProductToPublic } from "@/lib/product-mapper";
import { CACHE_TAGS } from "@/lib/cache";
import {
  ACCESORIOS_CATALOG_CATEGORY_SLUGS,
  ACCESORIOS_ROOT_SLUG,
  ACCESORIOS_SUBCATEGORIES,
  filterLegacyBrandSub,
  filterProductsByAccesoriosSub,
  getAccesoriosSubcategoryDef,
  isInAccesoriosCatalog,
  resolveAccesoriosSubSlug,
} from "@/lib/accesorios-catalog";

const productInclude = {
  images: { orderBy: { sortOrder: "asc" as const } },
  category: true,
};

export async function getAllProducts(): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: { active: true },
    include: productInclude,
    orderBy: { sortOrder: "asc" },
  });
  return rows.map(mapProductToPublic);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const row = await prisma.product.findFirst({
    where: { slug, active: true },
    include: productInclude,
  });
  return row ? mapProductToPublic(row) : undefined;
}

export async function getProductsByCategory(categorySlug: string): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: {
      active: true,
      category: { slug: categorySlug },
    },
    include: productInclude,
    orderBy: { sortOrder: "asc" },
  });

  return rows.map(mapProductToPublic);
}

export async function getAuricularesProducts(): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: {
      active: true,
      category: { slug: "auriculares" },
    },
    include: productInclude,
    orderBy: { sortOrder: "asc" },
  });

  return filterAuricularesProducts(rows.map(mapProductToPublic));
}

export async function getFeaturedProducts(limit = 4): Promise<Product[]> {
  const featured = await prisma.product.findMany({
    where: { active: true, featured: true, inStock: true },
    include: productInclude,
    take: limit,
    orderBy: { updatedAt: "desc" },
  });
  if (featured.length >= limit) {
    return featured.map(mapProductToPublic);
  }
  const iphones = await prisma.product.findMany({
    where: {
      active: true,
      inStock: true,
      category: { slug: "iphone-usados" },
    },
    include: productInclude,
    take: limit,
  });
  return iphones.map(mapProductToPublic);
}

export function filterProducts(
  items: Product[],
  query: {
    search?: string;
    inStockOnly?: boolean;
    sort?: "price-asc" | "price-desc" | "name";
  },
): Product[] {
  let result = [...items];

  if (query.search) {
    const q = query.search.toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.brand?.toLowerCase().includes(q) ?? false),
    );
  }

  if (query.inStockOnly) {
    result = result.filter((p) => p.inStock);
  }

  if (query.sort === "price-asc") {
    result.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
  } else if (query.sort === "price-desc") {
    result.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
  } else if (query.sort === "name") {
    result.sort((a, b) => a.name.localeCompare(b.name, "es"));
  }

  return result;
}

export async function getTickerItems() {
  const products = await prisma.product.findMany({
    where: { active: true, price: { not: null } },
    include: productInclude,
    take: 12,
    orderBy: { updatedAt: "desc" },
  });

  return products.map((p) => {
    const mapped = mapProductToPublic(p);
    const change = p.battery ? p.battery - 85 : Math.random() * 4 - 1;
    return {
      label: mapped.name,
      price: mapped.price
        ? `$ ${mapped.price.toLocaleString("es-AR")}`
        : "Consultar",
      change,
    };
  });
}

export async function getAllCategories() {
  return prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { children: { orderBy: { sortOrder: "asc" } } },
  });
}

export async function getCategoryMeta() {
  const cats = await getAllCategories();
  return Object.fromEntries(
    cats.map((c) => [
      c.slug,
      { slug: c.slug, title: c.title, description: c.description },
    ]),
  );
}

export async function getSiteSettings() {
  return getSiteSettingsCached();
}

async function getSiteSettingsUncached() {
  return prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });
}

const getSiteSettingsCached = unstable_cache(
  getSiteSettingsUncached,
  ["site-settings"],
  { revalidate: 300, tags: [CACHE_TAGS.siteSettings] },
);

export async function getHeroContent() {
  return getHeroContentCached();
}

async function getHeroContentUncached() {
  return prisma.heroContent.upsert({
    where: { id: "hero" },
    update: {},
    create: { id: "hero" },
  });
}

const getHeroContentCached = unstable_cache(
  getHeroContentUncached,
  ["hero-content"],
  { revalidate: 300, tags: [CACHE_TAGS.hero] },
);

export async function getActiveBanners() {
  return getActiveBannersCached();
}

async function getActiveBannersUncached() {
  return prisma.banner.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  });
}

const getActiveBannersCached = unstable_cache(
  getActiveBannersUncached,
  ["active-banners"],
  { revalidate: 300, tags: [CACHE_TAGS.banners] },
);

export async function getAccesoriosCatalogProducts(): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: {
      active: true,
      category: { slug: { in: [...ACCESORIOS_CATALOG_CATEGORY_SLUGS] } },
    },
    include: productInclude,
    orderBy: { sortOrder: "asc" },
  });
  return rows.map(mapProductToPublic);
}

export function getAccesoriosSubcategories() {
  return ACCESORIOS_SUBCATEGORIES;
}

export async function getAccesoriosSubcategoryProducts(
  rawSubSlug: string,
): Promise<{ products: Product[]; sub: ReturnType<typeof getAccesoriosSubcategoryDef> }> {
  const subSlug = resolveAccesoriosSubSlug(rawSubSlug) ?? rawSubSlug;
  const sub = getAccesoriosSubcategoryDef(subSlug);
  if (!sub) {
    return { products: [], sub: undefined };
  }

  const catalog = await getAccesoriosCatalogProducts();
  let products = filterProductsByAccesoriosSub(subSlug, catalog);

  if (products.length === 0) {
    const legacy = filterLegacyBrandSub(subSlug, catalog);
    if (legacy?.length) products = legacy;
  }

  return { products, sub };
}

export function countAccesoriosSubcategoryProducts(
  catalog: Product[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const sub of ACCESORIOS_SUBCATEGORIES) {
    counts[sub.slug] = filterProductsByAccesoriosSub(sub.slug, catalog).length;
  }
  return counts;
}

export async function getNavigationCategories() {
  const roots = await prisma.category.findMany({
    where: { parentId: null },
    orderBy: { sortOrder: "asc" },
    include: { children: { orderBy: { sortOrder: "asc" } } },
  });
  return roots;
}

export { isInAccesoriosCatalog, ACCESORIOS_ROOT_SLUG };
