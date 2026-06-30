import type { Product } from "@/lib/types";
import { normalizeProductName } from "@/lib/reference-product-parser";

/** Slugs confirmados en electronicpoint.com.ar/accesorios1/auriculares2/ */
export const REFERENCE_AURICULARES_SLUGS = new Set([
  "apple-earpods-usb-c-33qwv",
  "hoco-m97",
  "moto-sp106",
  "redmi-buds-6-play",
]);

const AURICULAR_KEYWORDS = [
  "auricular",
  "earpod",
  "ear pod",
  "earbuds",
  "ear buds",
  "airpods",
  "air pods",
  "headphone",
  "headset",
  "buds",
  "inauricular",
];

const EXCLUDE_KEYWORDS = [
  "cable",
  "cargador",
  "charger",
  "boostcharge",
  "funda",
  "case",
  "soporte",
  "support",
  "adaptador",
  "adapter",
  "power bank",
  "powerbank",
  "hub",
  "teclado",
  "keyboard",
  "mouse",
  "parlante",
  "speaker",
  "pencil",
  "vidrio",
  "templado",
  "estacion de carga",
  "estación de carga",
  "ventilacion",
  "ventilación",
  "magbuddy",
  "maglock",
  "thunderbolt",
];

export function isAuricularProduct(name: string, slug?: string): boolean {
  if (slug && REFERENCE_AURICULARES_SLUGS.has(slug)) {
    return true;
  }

  const normalized = normalizeProductName(name);
  const slugNorm = slug ? normalizeProductName(slug.replace(/-/g, " ")) : "";

  if (
    EXCLUDE_KEYWORDS.some(
      (keyword) => normalized.includes(keyword) || slugNorm.includes(keyword),
    )
  ) {
    return false;
  }

  if (
    AURICULAR_KEYWORDS.some(
      (keyword) => normalized.includes(keyword) || slugNorm.includes(keyword),
    )
  ) {
    return true;
  }

  // Modelos de auriculares sin palabra clave explícita en el nombre
  if (/^hoco m\d+/.test(normalized) || /^moto sp\d+/.test(normalized)) {
    return true;
  }

  return false;
}

export function filterAuricularesProducts<T extends Pick<Product, "name" | "slug">>(
  products: T[],
): T[] {
  return products.filter((product) => isAuricularProduct(product.name, product.slug));
}

export const AURICULARES_CATEGORY_SLUG = "auriculares";

/** Rutas de listado confiables en la referencia (auriculares reales). */
export const TRUSTED_AURICULARES_LISTING_PATHS = [
  "/accesorios1/auriculares2/",
  "/auriculares/",
] as const;
