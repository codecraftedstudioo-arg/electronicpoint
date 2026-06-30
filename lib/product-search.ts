import { CATEGORY_META } from "@/data/navigation";
import { prisma } from "@/lib/db";
import { mapProductToPublic } from "@/lib/product-mapper";
import type { Product } from "@/lib/types";
import type { Prisma } from "@prisma/client";

const CATEGORY_ORDER = ["iphone-usados", "accesorios1", "apple", "auriculares"];
const DEFAULT_LIMIT = 24;
const MIN_QUERY_LENGTH = 2;

const productInclude = {
  images: { orderBy: { sortOrder: "asc" as const } },
  category: true,
};

export type SearchResultItem = {
  slug: string;
  name: string;
  url: string;
  image: string | null;
  price: number | null;
  inStock: boolean;
  categorySlug: string;
  categoryTitle: string;
};

export type SearchResultGroup = {
  categorySlug: string;
  categoryTitle: string;
  items: SearchResultItem[];
};

function categoryTitle(slug: string): string {
  return CATEGORY_META[slug]?.title ?? slug;
}

function toSearchItem(product: Product): SearchResultItem {
  const categorySlug = product.categories[0] ?? "otros";
  return {
    slug: product.slug,
    name: product.name,
    url: product.url,
    image: product.image,
    price: product.price,
    inStock: product.inStock,
    categorySlug,
    categoryTitle: categoryTitle(categorySlug),
  };
}

function groupResults(items: SearchResultItem[]): SearchResultGroup[] {
  const byCategory = new Map<string, SearchResultItem[]>();

  for (const item of items) {
    const list = byCategory.get(item.categorySlug) ?? [];
    list.push(item);
    byCategory.set(item.categorySlug, list);
  }

  const slugs = [
    ...CATEGORY_ORDER.filter((slug) => byCategory.has(slug)),
    ...[...byCategory.keys()].filter((slug) => !CATEGORY_ORDER.includes(slug)),
  ];

  return slugs.map((categorySlug) => ({
    categorySlug,
    categoryTitle: categoryTitle(categorySlug),
    items: byCategory.get(categorySlug) ?? [],
  }));
}

/** Variantes del término (plural/singular simple en español). */
export function expandSearchTokens(query: string): string[] {
  const base = query.trim().toLowerCase();
  if (base.length < MIN_QUERY_LENGTH) return [];

  const tokens = new Set<string>([base]);

  if (base.endsWith("es") && base.length > 4) {
    tokens.add(base.slice(0, -2));
  } else if (base.endsWith("s") && base.length > 3) {
    tokens.add(base.slice(0, -1));
  }

  return [...tokens];
}

function matchesTokens(product: Product, tokens: string[]): boolean {
  const haystack = [
    product.name,
    product.brand ?? "",
    product.slug,
    product.subcategory ?? "",
  ]
    .join(" ")
    .toLowerCase();

  return tokens.some((token) => haystack.includes(token));
}

function isPostgresDatabase(): boolean {
  const url = process.env.DATABASE_URL ?? "";
  return url.startsWith("postgres://") || url.startsWith("postgresql://");
}

function buildPostgresWhere(tokens: string[]): Prisma.ProductWhereInput {
  return {
    active: true,
    OR: tokens.flatMap((token) => [
      { name: { contains: token, mode: "insensitive" } },
      { brand: { contains: token, mode: "insensitive" } },
      { slug: { contains: token, mode: "insensitive" } },
      { subcategory: { contains: token, mode: "insensitive" } },
    ]),
  };
}

export function isValidSearchQuery(query: string): boolean {
  return query.trim().length >= MIN_QUERY_LENGTH;
}

export async function searchProducts(
  query: string,
  limit = DEFAULT_LIMIT,
): Promise<SearchResultGroup[]> {
  const tokens = expandSearchTokens(query);
  if (tokens.length === 0) return [];

  if (isPostgresDatabase()) {
    const rows = await prisma.product.findMany({
      where: buildPostgresWhere(tokens),
      include: productInclude,
      take: limit,
      orderBy: [{ inStock: "desc" }, { name: "asc" }],
    });

    return groupResults(rows.map(mapProductToPublic).map(toSearchItem));
  }

  // SQLite: sin `mode: insensitive` — filtrar en memoria (catálogo pequeño).
  const rows = await prisma.product.findMany({
    where: { active: true },
    include: productInclude,
    orderBy: [{ inStock: "desc" }, { name: "asc" }],
  });

  const items = rows
    .map(mapProductToPublic)
    .filter((product) => matchesTokens(product, tokens))
    .slice(0, limit)
    .map(toSearchItem);

  return groupResults(items);
}
