import type { CartItem } from "@/lib/types";
import type { ShippingMethodId, ShippingQuote } from "@/lib/checkout-types";
import { qualifiesForFreeShipping } from "@/lib/checkout-totals";

const FREE_SHIPPING_THRESHOLD = 120_000;

function isCabaArea(province: string, postalCode: string): boolean {
  const p = province.toLowerCase();
  if (p.includes("caba") || p.includes("capital federal") || p.includes("ciudad autónoma")) {
    return true;
  }
  const cp = postalCode.replace(/\D/g, "");
  return cp.length >= 4 && cp.startsWith("1");
}

function isGba(province: string): boolean {
  const p = province.toLowerCase();
  return p.includes("buenos aires") && !p.includes("capital");
}

export function getShippingCost(
  method: ShippingMethodId,
  subtotalAfterDiscount: number,
  items: CartItem[],
): number {
  if (method === "pickup") return 0;
  if (qualifiesForFreeShipping(items, subtotalAfterDiscount)) return 0;
  if (method === "express") return 6_500;
  return 4_500;
}

export function quoteShippingOptions(input: {
  province: string;
  city: string;
  postalCode: string;
  subtotalAfterDiscount: number;
  items: CartItem[];
}): ShippingQuote[] {
  const { province, city, postalCode, subtotalAfterDiscount, items } = input;
  const free = qualifiesForFreeShipping(items, subtotalAfterDiscount);
  const caba = isCabaArea(province, postalCode);
  const gba = isGba(province);

  let standardDays = "5 a 8 días hábiles";
  let expressDays = "2 a 4 días hábiles";
  let standardBase = 4_500;
  let expressBase = 6_500;

  if (caba) {
    standardDays = "1 a 2 días hábiles";
    expressDays = "24 a 48 hs";
    standardBase = 3_500;
    expressBase = 5_500;
  } else if (gba) {
    standardDays = "2 a 4 días hábiles";
    expressDays = "1 a 2 días hábiles";
    standardBase = 4_000;
    expressBase = 6_000;
  } else if (province.trim()) {
    standardDays = "5 a 10 días hábiles";
    expressDays = "3 a 5 días hábiles";
    standardBase = 7_500;
    expressBase = 10_500;
  }

  const standardCost = free ? 0 : standardBase;
  const expressCost = free ? 0 : expressBase;

  const localityNote =
    city.trim() && postalCode.trim()
      ? `Estimado para ${city.trim()} (CP ${postalCode.trim()})`
      : "Completá tu localidad para una estimación más precisa";

  return [
    {
      method: "pickup",
      cost: 0,
      estimatedDays: "Retiro en 24 hs",
      label: "Retiro en el local",
      description: "Costa Rica 5509, Palermo, CABA · Sin costo",
    },
    {
      method: "standard",
      cost: standardCost,
      estimatedDays: standardDays,
      label: "Envío estándar",
      description: free
        ? `Envío gratis · ${localityNote}`
        : `${localityNote} · ${standardDays}`,
    },
    {
      method: "express",
      cost: expressCost,
      estimatedDays: expressDays,
      label: "Envío express",
      description: free
        ? `Envío gratis · Entrega prioritaria · ${localityNote}`
        : `Entrega prioritaria · ${localityNote}`,
    },
  ];
}

export { FREE_SHIPPING_THRESHOLD };
