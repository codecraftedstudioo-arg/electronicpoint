import {
  decodeHtmlEntities,
  extractJsonLdDescription,
  extractJsonLdName,
  extractUserContentHtml,
  htmlDescriptionToMarkdown,
  splitDescriptionAndSpecs,
} from "@/lib/reference-product-content";
import { extractProductGalleryImages } from "@/lib/reference-product-images";

export const REFERENCE_BASE = "https://electronicpoint.com.ar";

export type ReferenceProductSummary = {
  slug: string;
  name: string;
  url: string;
  sourcePaths: string[];
};

export type ReferenceProductDetail = {
  slug: string;
  name: string;
  description: string;
  specifications: string;
  brand: string | null;
  price: number | null;
  compareAtPrice: number | null;
  discount: number;
  stock: number;
  inStock: boolean;
  freeShipping: boolean;
  images: string[];
};

export function extractSlugFromUrl(url: string): string | null {
  const match = url.match(/\/productos\/([^/?#]+)/);
  return match?.[1] ?? null;
}

export function parseCatalogFromHtml(
  html: string,
  sourcePath: string,
): ReferenceProductSummary[] {
  const products: ReferenceProductSummary[] = [];
  const blocks = html.split('"@type": "Product"').slice(1);

  for (const block of blocks) {
    const nameMatch = block.match(/"name":\s*"((?:\\.|[^"\\])*)"/);
    const urlMatch = block.match(/"@id":\s*"([^"]+\/productos\/[^"]+)"/);
    if (!nameMatch || !urlMatch) continue;

    const slug = extractSlugFromUrl(urlMatch[1]);
    if (!slug) continue;

    products.push({
      slug,
      name: nameMatch[1].replace(/\\"/g, '"').replace(/\\n/g, " "),
      url: urlMatch[1],
      sourcePaths: [sourcePath],
    });
  }

  return products;
}

export function parseProductDetail(
  html: string,
  slug: string,
): ReferenceProductDetail {
  const productSection =
    html.split('id="single-product"')[1]?.split("Productos similares")[0] ?? html;

  const name = extractJsonLdName(html) || slug;

  const brandMatch = productSection.match(
    /"brand":\s*\{\s*"@type":\s*"Brand",\s*"name":\s*"([^"]+)"/,
  );
  const brand = brandMatch?.[1] ?? null;

  const variantsRaw = productSection.match(/data-variants="([^"]+)"/)?.[1];
  let price: number | null = null;
  let compareAtPrice: number | null = null;
  let stock = 0;
  let inStock = false;
  let freeShipping = /Envío gratis/i.test(productSection);

  if (variantsRaw) {
    try {
      const variants = JSON.parse(decodeHtmlEntities(variantsRaw)) as Array<{
        price_number: number | null;
        compare_at_price_number: number | null;
        stock: number;
        available: boolean;
        contact: boolean;
      }>;
      const variant = variants[0];
      if (variant) {
        price = variant.contact ? null : variant.price_number;
        compareAtPrice = variant.compare_at_price_number;
        stock = variant.stock ?? 0;
        inStock = variant.available && !variant.contact && stock > 0;
        if (variant.available && !variant.contact && stock === 0) {
          inStock = true;
        }
      }
    } catch {
      // fallback JSON-LD below
    }
  }

  if (price === null && !productSection.includes('"contact":true')) {
    const priceMatch = productSection.match(/"price":\s*"(\d+)"/);
    if (priceMatch) price = Number(priceMatch[1]);
    const stockMatch = productSection.match(
      /"inventoryLevel":\s*\{\s*"@type":\s*"QuantitativeValue",\s*"value":\s*"(\d+)"/,
    );
    if (stockMatch) {
      stock = Number(stockMatch[1]);
      inStock = stock > 0;
    }
    const availability = productSection.match(/"availability":\s*"([^"]+)"/)?.[1];
    if (availability?.includes("OutOfStock")) inStock = false;
    if (availability?.includes("InStock")) inStock = true;
  }

  let discount = 0;
  if (price != null && compareAtPrice != null && compareAtPrice > price) {
    discount = Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
  }

  const images = extractProductGalleryImages(html);

  const contentHtml = extractUserContentHtml(html);
  let description = "";
  let specifications = "";

  if (contentHtml) {
    const markdown = htmlDescriptionToMarkdown(contentHtml);
    const split = splitDescriptionAndSpecs(markdown, extractJsonLdDescription(html));
    description = split.description;
    specifications = split.specifications;
  }

  if (!description.trim()) {
    description = extractJsonLdDescription(html);
  }

  return {
    slug,
    name,
    description,
    specifications,
    brand,
    price,
    compareAtPrice,
    discount,
    stock,
    inStock,
    freeShipping,
    images,
  };
}

export async function fetchReferenceHtml(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { "User-Agent": "ElectronicPoint-CatalogSync/1.0" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

export async function verifyImageUrl(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: "HEAD" });
    return res.ok;
  } catch {
    return false;
  }
}

export function normalizeProductName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractBatteryFromName(name: string): number | null {
  const match = name.match(/(\d{1,3})\s*%/);
  if (!match) return null;
  const value = Number(match[1]);
  return value > 0 && value <= 100 ? value : null;
}
