"use client";

import { ProductCarousel } from "@/components/product/ProductCarousel";
import type { Product } from "@/lib/types";

const SIMILAR_CAROUSEL_SLIDES = {
  base: 1,
  sm: 2,
  md: 3,
  lg: 4,
  xl: 5,
  "2xl": 6,
} as const;

type SimilarProductsProps = {
  products: Product[];
};

export function SimilarProducts({ products }: SimilarProductsProps) {
  if (products.length === 0) return null;

  return (
    <section className="mt-16 border-t border-ep-border pt-12">
      <div className="mb-8">
        <p className="text-sm uppercase tracking-wider text-ep-green">
          Te puede interesar
        </p>
        <h2 className="mt-1 text-2xl font-bold text-ep-text sm:text-3xl">
          Productos similares
        </h2>
      </div>

      <ProductCarousel products={products} slidesPerView={SIMILAR_CAROUSEL_SLIDES} />
    </section>
  );
}
