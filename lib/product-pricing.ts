import type { Product } from "@/lib/types";

export type ProductPricing = {
  salePrice: number | null;
  compareAtPrice: number | null;
  discountPercent: number | null;
  hasDiscount: boolean;
};

type PricingInput = Pick<Product, "price" | "compareAtPrice" | "discount">;

export function getProductPricing(product: PricingInput): ProductPricing {
  const salePrice = product.price;

  if (salePrice == null) {
    return {
      salePrice: null,
      compareAtPrice: null,
      discountPercent: null,
      hasDiscount: false,
    };
  }

  let compareAtPrice = product.compareAtPrice ?? null;

  if (compareAtPrice != null && compareAtPrice <= salePrice) {
    compareAtPrice = null;
  }

  let discountPercent =
    product.discount > 0 ? Math.round(product.discount) : null;

  if (compareAtPrice != null) {
    discountPercent = Math.round(
      ((compareAtPrice - salePrice) / compareAtPrice) * 100,
    );
  } else if (discountPercent != null && discountPercent > 0) {
    compareAtPrice = Math.round(salePrice / (1 - discountPercent / 100));
    if (compareAtPrice <= salePrice) {
      compareAtPrice = null;
      discountPercent = null;
    }
  }

  const hasDiscount =
    compareAtPrice != null &&
    compareAtPrice > salePrice &&
    discountPercent != null &&
    discountPercent > 0;

  return {
    salePrice,
    compareAtPrice: hasDiscount ? compareAtPrice : null,
    discountPercent: hasDiscount ? discountPercent : null,
    hasDiscount,
  };
}
