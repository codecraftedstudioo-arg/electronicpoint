"use client";

import { formatPriceARS } from "@/lib/format";
import { getProductPricing } from "@/lib/product-pricing";
import { ProductPrice } from "@/components/ui/ProductPrice";
import type { Product } from "@/lib/types";

type ProductPriceDisplayProps = {
  product: Pick<Product, "price" | "compareAtPrice" | "discount">;
  size?: "sm" | "lg";
  label?: string;
  className?: string;
};

const sizeStyles = {
  sm: {
    compare: "text-sm",
    badge: "text-[10px] px-1.5 py-0.5",
    price: "text-xl",
  },
  lg: {
    compare: "text-base",
    badge: "text-xs px-2 py-0.5",
    price: "text-3xl",
  },
} as const;

export function ProductPriceDisplay({
  product,
  size = "sm",
  label = "Precio mercado",
  className = "",
}: ProductPriceDisplayProps) {
  const pricing = getProductPricing(product);
  const styles = sizeStyles[size];

  return (
    <div className={className}>
      {label && (
        <p className="text-[10px] uppercase tracking-wider text-ep-muted sm:text-xs">
          {label}
        </p>
      )}

      {pricing.hasDiscount && (
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span
            className={`font-mono text-ep-muted line-through ${styles.compare}`}
            aria-label={`Precio anterior ${formatPriceARS(pricing.compareAtPrice)}`}
          >
            {formatPriceARS(pricing.compareAtPrice)}
          </span>
          <span
            className={`rounded-md bg-ep-red/90 font-bold uppercase text-ep-on-red ${styles.badge}`}
          >
            -{pricing.discountPercent}%
          </span>
        </div>
      )}

      <ProductPrice
        amount={pricing.salePrice}
        className={`font-mono font-bold text-ep-green ${pricing.hasDiscount ? "mt-0.5" : "mt-1"} block ${styles.price}`}
      />
    </div>
  );
}

export function ProductDiscountBadge({
  product,
  className = "",
}: {
  product: Pick<Product, "price" | "compareAtPrice" | "discount">;
  className?: string;
}) {
  const pricing = getProductPricing(product);
  if (!pricing.hasDiscount || pricing.discountPercent == null) return null;

  return (
    <span
      className={`rounded-md bg-ep-red/90 px-2 py-0.5 text-[10px] font-bold uppercase text-ep-on-red ${className}`}
    >
      -{pricing.discountPercent}%
    </span>
  );
}
