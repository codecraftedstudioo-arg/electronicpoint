import type { CartItem } from "@/lib/types";
import type { OrderTotals, ShippingMethodId } from "@/lib/checkout-types";
import { getShippingCost } from "@/lib/shipping";

const FREE_SHIPPING_THRESHOLD = 120_000;

export function calculateDiscount(items: CartItem[]): number {
  return items.reduce((sum, { product, quantity }) => {
    const base = (product.price ?? 0) * quantity;
    return sum + Math.round(base * (product.discount ?? 0) / 100);
  }, 0);
}

export function calculateSubtotal(items: CartItem[]): number {
  return items.reduce(
    (sum, { product, quantity }) => sum + (product.price ?? 0) * quantity,
    0,
  );
}

export function qualifiesForFreeShipping(items: CartItem[], subtotalAfterDiscount: number): boolean {
  if (subtotalAfterDiscount >= FREE_SHIPPING_THRESHOLD) return true;
  return items.length > 0 && items.every(({ product }) => product.freeShipping);
}

export function calculateOrderTotals(
  items: CartItem[],
  shippingMethod: ShippingMethodId | null,
  shippingCostOverride?: number,
): OrderTotals {
  const subtotal = calculateSubtotal(items);
  const discount = calculateDiscount(items);
  const afterDiscount = subtotal - discount;
  const itemCount = items.reduce((n, i) => n + i.quantity, 0);

  let shippingCost = 0;
  if (shippingMethod === "pickup") {
    shippingCost = 0;
  } else if (shippingCostOverride != null) {
    shippingCost = shippingCostOverride;
  } else if (shippingMethod) {
    shippingCost = getShippingCost(shippingMethod, afterDiscount, items);
  }

  return {
    subtotal,
    discount,
    shippingCost,
    total: afterDiscount + shippingCost,
    itemCount,
  };
}
