import type { Product as DbProduct, ProductImage, Category } from "@prisma/client";
import type { Product } from "@/lib/types";

export type ProductWithRelations = DbProduct & {
  images: ProductImage[];
  category: Category;
};

export function mapProductToPublic(p: ProductWithRelations): Product {
  const sorted = [...p.images].sort((a, b) => a.sortOrder - b.sortOrder);
  const imageUrls = sorted.map((i) => i.url);
  const cover = imageUrls[0] ?? null;

  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description,
    specifications: p.specifications,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    url: `/productos/${p.slug}/`,
    image: cover,
    images: imageUrls.length ? imageUrls : undefined,
    discount: p.discount,
    inStock: p.inStock && p.stock > 0,
    stock: p.stock,
    freeShipping: p.freeShipping,
    battery: p.battery,
    brand: p.brand,
    categories: [p.category.slug],
    subcategory: p.subcategory ?? undefined,
    featured: p.featured,
    active: p.active,
  };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
