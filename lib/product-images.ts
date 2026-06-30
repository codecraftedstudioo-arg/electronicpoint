import type { Product } from "@/lib/types";

/** Portada + galería completa (1024px cuando está disponible). */
export function getProductImages(product: Product): string[] {
  if (product.images && product.images.length > 0) {
    return product.images;
  }
  if (product.image) {
    return [product.image];
  }
  return [];
}

export function getProductCoverImage(product: Product): string | null {
  const images = getProductImages(product);
  return images[0] ?? product.image;
}
