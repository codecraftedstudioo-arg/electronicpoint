/**
 * Importa / actualiza la categoría Auriculares desde electronicpoint.com.ar
 * Uso: npx tsx scripts/sync-auriculares.ts
 */

import { PrismaClient } from "@prisma/client";

const REFERENCE_BASE = "https://electronicpoint.com.ar";
const CATALOG_PATH = "/accesorios1/auriculares2/";
const CATEGORY_SLUG = "auriculares";
const SUBCATEGORY = "auriculares2";

type ReferenceProductSummary = {
  slug: string;
  name: string;
  url: string;
};

type ReferenceProductDetail = {
  slug: string;
  name: string;
  description: string;
  brand: string | null;
  price: number | null;
  compareAtPrice: number | null;
  discount: number;
  stock: number;
  inStock: boolean;
  freeShipping: boolean;
  images: string[];
};

type Report = {
  imported: string[];
  updated: string[];
  imagesLoaded: number;
  failed: { slug: string; name: string; reason: string }[];
};

const prisma = new PrismaClient();

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'");
}

function extractSlugFromUrl(url: string): string | null {
  const match = url.match(/\/productos\/([^/?#]+)/);
  return match?.[1] ?? null;
}

function parseCatalogFromHtml(html: string): ReferenceProductSummary[] {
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
    });
  }

  return products;
}

function parseProductDetail(html: string, slug: string): ReferenceProductDetail {
  const productSection = html.split('id="single-product"')[1]?.split("Productos similares")[0] ?? html;

  const nameMatch =
    productSection.match(/"name":\s*"((?:\\.|[^"\\])*)"/) ??
    html.match(/<h1[^>]*>([^<]+)<\/h1>/);
  const name = nameMatch
    ? nameMatch[1].replace(/\\"/g, '"').trim()
    : slug;

  const descriptionMatch = productSection.match(/"description":\s*"((?:\\.|[^"\\])*)"/);
  const description = descriptionMatch
    ? descriptionMatch[1].replace(/\\"/g, '"').replace(/\\n/g, "\n")
    : "";

  const brandMatch = productSection.match(/"brand":\s*\{\s*"@type":\s*"Brand",\s*"name":\s*"([^"]+)"/);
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
      }
    } catch {
      // fallback JSON-LD below
    }
  }

  if (price === null && !productSection.includes('"contact":true')) {
    const priceMatch = productSection.match(/"price":\s*"(\d+)"/);
    if (priceMatch) price = Number(priceMatch[1]);
    const stockMatch = productSection.match(/"inventoryLevel":\s*\{\s*"@type":\s*"QuantitativeValue",\s*"value":\s*"(\d+)"/);
    if (stockMatch) {
      stock = Number(stockMatch[1]);
      inStock = stock > 0;
    }
    const availability = productSection.match(/"availability":\s*"([^"]+)"/)?.[1];
    if (availability?.includes("OutOfStock")) inStock = false;
  }

  let discount = 0;
  if (price != null && compareAtPrice != null && compareAtPrice > price) {
    discount = Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
  }

  const galleryMatches = [
    ...productSection.matchAll(
      /href="(\/\/dcdn-us\.mitiendanube\.com\/stores\/006\/472\/680\/products\/[^"]+1024-1024\.webp)"/g,
    ),
  ];

  const images: string[] = [];
  const seen = new Set<string>();
  for (const match of galleryMatches) {
    const url = `https:${match[1]}`;
    if (!seen.has(url)) {
      seen.add(url);
      images.push(url);
    }
  }

  if (images.length === 0) {
    const imageMatch = productSection.match(/"image":\s*"([^"]+)"/);
    if (imageMatch) {
      images.push(imageMatch[1].replace(/-480-0\.webp$/, "-1024-1024.webp"));
    }
  }

  return {
    slug,
    name,
    description,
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

async function fetchHtml(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { "User-Agent": "ElectronicPoint-AuricularesSync/1.0" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

async function verifyImage(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: "HEAD" });
    return res.ok;
  } catch {
    return false;
  }
}

async function ensureCategory() {
  return prisma.category.upsert({
    where: { slug: CATEGORY_SLUG },
    update: {},
    create: {
      slug: CATEGORY_SLUG,
      title: "Auriculares",
      description:
        "Auriculares inalámbricos, deportivos y con cancelación de ruido.",
      sortOrder: 3,
    },
  });
}

async function upsertProduct(
  detail: ReferenceProductDetail,
  categoryId: string,
  report: Report,
) {
  const validImages: string[] = [];
  for (const url of detail.images) {
    const ok = await verifyImage(url);
    if (ok) validImages.push(url);
    else {
      report.failed.push({
        slug: detail.slug,
        name: detail.name,
        reason: `Imagen no accesible: ${url}`,
      });
    }
  }

  if (validImages.length === 0) {
    throw new Error("Sin imágenes válidas");
  }

  const existing = await prisma.product.findUnique({
    where: { slug: detail.slug },
    include: { images: true },
  });

  const data = {
    name: detail.name,
    description: detail.description,
    price: detail.price,
    compareAtPrice: detail.compareAtPrice,
    discount: detail.discount,
    stock: detail.stock,
    inStock: detail.inStock,
    freeShipping: detail.freeShipping,
    brand: detail.brand,
    subcategory: SUBCATEGORY,
    categoryId,
    active: true,
  };

  if (existing) {
    await prisma.product.update({
      where: { id: existing.id },
      data,
    });
    await prisma.productImage.deleteMany({ where: { productId: existing.id } });
    for (let i = 0; i < validImages.length; i++) {
      await prisma.productImage.create({
        data: { productId: existing.id, url: validImages[i], sortOrder: i },
      });
    }
    report.updated.push(detail.name);
  } else {
    await prisma.product.create({
      data: {
        slug: detail.slug,
        ...data,
        images: {
          create: validImages.map((url, i) => ({ url, sortOrder: i })),
        },
      },
    });
    report.imported.push(detail.name);
  }

  report.imagesLoaded += validImages.length;
}

async function main() {
  const report: Report = {
    imported: [],
    updated: [],
    imagesLoaded: 0,
    failed: [],
  };

  console.log("Obteniendo catálogo de auriculares desde electronicpoint.com.ar...\n");

  const catalogHtml = await fetchHtml(`${REFERENCE_BASE}${CATALOG_PATH}`);
  const catalog = parseCatalogFromHtml(catalogHtml);

  if (catalog.length === 0) {
    throw new Error("No se encontraron auriculares en el sitio de referencia");
  }

  console.log(`Modelos encontrados en referencia: ${catalog.length}\n`);

  const category = await ensureCategory();

  for (const item of catalog) {
    try {
      console.log(`Procesando: ${item.name}...`);
      const html = await fetchHtml(`${REFERENCE_BASE}/productos/${item.slug}/`);
      const detail = parseProductDetail(html, item.slug);

      if (detail.images.length === 0) {
        report.failed.push({
          slug: item.slug,
          name: item.name,
          reason: "No se encontraron imágenes en la galería",
        });
        continue;
      }

      await upsertProduct(detail, category.id, report);
      console.log(`  ✓ ${detail.images.length} imágenes · precio: ${detail.price ?? "Consultar"}`);
    } catch (err) {
      report.failed.push({
        slug: item.slug,
        name: item.name,
        reason: err instanceof Error ? err.message : "Error desconocido",
      });
    }
  }

  console.log("\n═══════════════════════════════════════════");
  console.log(" RESUMEN — Importación Auriculares");
  console.log("═══════════════════════════════════════════\n");
  console.log(`Importados (nuevos):     ${report.imported.length}`);
  console.log(`Actualizados:          ${report.updated.length}`);
  console.log(`Imágenes cargadas:     ${report.imagesLoaded}`);
  console.log(`No importados:         ${report.failed.length}\n`);

  if (report.imported.length > 0) {
    console.log("── Nuevos ──");
    report.imported.forEach((n) => console.log(`• ${n}`));
    console.log("");
  }

  if (report.updated.length > 0) {
    console.log("── Actualizados ──");
    report.updated.forEach((n) => console.log(`• ${n}`));
    console.log("");
  }

  if (report.failed.length > 0) {
    console.log("── No importados ──");
    report.failed.forEach((f) => console.log(`• ${f.name} (${f.slug}): ${f.reason}`));
  }

  const total = await prisma.product.count({
    where: { category: { slug: CATEGORY_SLUG } },
  });
  console.log(`\nTotal auriculares en tienda: ${total}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
