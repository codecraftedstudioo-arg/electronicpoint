import type { Product } from "@/lib/types";
import { normalizeProductName } from "@/lib/reference-product-parser";

/** Slugs confirmados en electronicpoint.com.ar/accesorios1/de-auto/ */
export const REFERENCE_AUTO_SLUGS = new Set([
  "cargador-anker-triple-puerto-con-cable-usb-c",
  "cargador-belkin-dual-car-pps",
  "cargador-hoco-z57-usb-c-30w-hoco",
  "cargador-ldnio-dual-usb-car-dl-c29",
  "soporte-automatico-con-carga-inalambrica-15w-para-auto-4h7xv",
  "soporte-de-ventilacion-carga-inalambrica-naztech-maglock",
  "soporte-de-ventilacion-vent-360-naztech",
  "soporte-magnetico-hoco-ca81",
  "soporte-magnetico-hypergear-mag-grip-3-in-1",
  "soporte-magnetico-naztech-magbuddy",
  "soporte-ventilacion-hoco-cph01",
  "soporte-ventilacion-magnetico-naztech",
]);

const AUTO_KEYWORDS = [
  "para auto",
  "de auto",
  "en auto",
  "automovil",
  "vehiculo",
  "dual car",
  "usb car",
  "car pps",
  "encendedor",
  "cigarette",
  "ventilacion",
  "ventilación",
  "parabrisas",
  "windshield",
  "rejilla",
  "transmisor",
  "maglock",
  "mag grip",
  "magbuddy",
];

const AUTO_EXCLUDE = [
  "laptop",
  "de pared",
  "power bank",
  "powerbank",
  "estacion de carga",
  "estación de carga",
  "dual pad",
];

export function isAutoProduct(
  product: Pick<Product, "name" | "slug" | "subcategory">,
): boolean {
  if (product.subcategory === "auto") return true;
  if (REFERENCE_AUTO_SLUGS.has(product.slug)) return true;

  const name = normalizeProductName(product.name);
  const slug = product.slug.toLowerCase();

  if (AUTO_EXCLUDE.some((keyword) => name.includes(keyword))) {
    return false;
  }

  if (AUTO_KEYWORDS.some((keyword) => name.includes(keyword))) {
    return true;
  }

  if (
    slug.includes("-car-") ||
    slug.includes("car-") ||
    slug.endsWith("-car") ||
    slug.includes("de-auto")
  ) {
    return true;
  }

  return false;
}

export const AUTO_SUBCATEGORY_SLUG = "auto";
