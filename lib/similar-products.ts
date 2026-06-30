import type { Product } from "@/lib/types";
import { prisma } from "@/lib/db";
import { mapProductToPublic } from "@/lib/product-mapper";

const productInclude = {
  images: { orderBy: { sortOrder: "asc" as const } },
  category: true,
};

const DEFAULT_LIMIT = 12;

function priceInRange(price: number | null, min: number, max: number): boolean {
  return price != null && price >= min && price <= max;
}

/**
 * Selects similar products in priority order:
 * 1. Same category
 * 2. Same brand
 * 3. Similar price (±20%)
 * 4. Any other active products (in stock first)
 */
export function rankSimilarProducts(
  current: Product,
  pool: Product[],
  limit = DEFAULT_LIMIT,
): Product[] {
  const picked: Product[] = [];
  const used = new Set<string>([current.slug]);

  const add = (candidates: Product[]) => {
    for (const product of candidates) {
      if (picked.length >= limit) return;
      if (used.has(product.slug)) continue;
      picked.push(product);
      used.add(product.slug);
    }
  };

  const others = pool.filter((p) => p.slug !== current.slug && p.active !== false);
  const categorySlug = current.categories[0];
  const brand = current.brand?.trim().toLowerCase();
  const price = current.price ?? 0;
  const minPrice = price > 0 ? Math.floor(price * 0.8) : 0;
  const maxPrice = price > 0 ? Math.ceil(price * 1.2) : 0;

  const byStock = (a: Product, b: Product) => {
    if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return a.name.localeCompare(b.name, "es");
  };

  add(others.filter((p) => p.categories[0] === categorySlug).sort(byStock));

  if (brand) {
    add(others.filter((p) => p.brand?.trim().toLowerCase() === brand).sort(byStock));
  }

  if (price > 0) {
    add(
      others
        .filter((p) => priceInRange(p.price, minPrice, maxPrice))
        .sort(byStock),
    );
  }

  add([...others].sort(byStock));

  return picked.slice(0, limit);
}

export async function getSimilarProducts(
  product: Product,
  limit = DEFAULT_LIMIT,
): Promise<Product[]> {
  const excludeSlug = product.slug;
  const categorySlug = product.categories[0];
  const brand = product.brand?.trim();
  const price = product.price ?? 0;
  const minPrice = price > 0 ? Math.floor(price * 0.8) : 0;
  const maxPrice = price > 0 ? Math.ceil(price * 1.2) : 0;

  const picked: Product[] = [];
  const usedSlugs = new Set([excludeSlug]);

  const fetchBatch = async (
    extraWhere: Record<string, unknown>,
    take: number,
  ) => {
    if (take <= 0) return;

    const rows = await prisma.product.findMany({
      where: {
        active: true,
        slug: { notIn: [...usedSlugs] },
        ...extraWhere,
      },
      include: productInclude,
      take,
      orderBy: [{ inStock: "desc" }, { featured: "desc" }, { sortOrder: "asc" }],
    });

    for (const row of rows) {
      if (picked.length >= limit) break;
      const mapped = mapProductToPublic(row);
      picked.push(mapped);
      usedSlugs.add(mapped.slug);
    }
  };

  await fetchBatch({ category: { slug: categorySlug } }, limit);

  if (picked.length < limit && brand) {
    await fetchBatch({ brand }, limit - picked.length);
  }

  if (picked.length < limit && price > 0) {
    await fetchBatch(
      { price: { gte: minPrice, lte: maxPrice } },
      limit - picked.length,
    );
  }

  if (picked.length < limit) {
    await fetchBatch({}, limit - picked.length);
  }

  return picked;
}
