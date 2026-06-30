/**
 * Sincroniza precios de accesorios desde electronicpoint.com.ar
 * Uso: npx tsx scripts/sync-accesorios-prices.ts
 */

import { PrismaClient } from "@prisma/client";

const REFERENCE_BASE = "https://electronicpoint.com.ar";
const CATEGORY_SLUG = "accesorios1";

const REFERENCE_PATHS = [
  "/accesorios1/",
  "/accesorios1/cargadores/",
  "/accesorios1/cables/",
  "/accesorios1/power-bank/",
  "/accesorios1/auriculares2/",
  "/accesorios1/soportes/",
  "/accesorios1/de-auto/",
  "/accesorios1/apple/",
  "/accesorios1/anker/",
  "/accesorios1/ldnio/",
  "/accesorios1/belkin/",
];

type ReferenceProduct = {
  slug: string;
  name: string;
  price: number;
  url: string;
};

function extractSlugFromUrl(url: string): string | null {
  const match = url.match(/\/productos\/([^/?#]+)/);
  return match?.[1] ?? null;
}

function parseProductsFromHtml(html: string): ReferenceProduct[] {
  const products: ReferenceProduct[] = [];
  const blocks = html.split('"@type": "Product"').slice(1);

  for (const block of blocks) {
    const nameMatch = block.match(/"name":\s*"((?:\\.|[^"\\])*)"/);
    const urlMatch = block.match(/"@id":\s*"([^"]+\/productos\/[^"]+)"/);
    const priceMatch = block.match(/"price":\s*"(\d+)"/);

    if (!nameMatch || !urlMatch || !priceMatch) continue;

    const slug = extractSlugFromUrl(urlMatch[1]);
    if (!slug) continue;

    const name = nameMatch[1].replace(/\\"/g, '"').replace(/\\n/g, " ");
    const price = Number(priceMatch[1]);

    products.push({ slug, name, price, url: urlMatch[1] });
  }

  return products;
}

async function fetchReferenceCatalog(): Promise<Map<string, ReferenceProduct>> {
  const catalog = new Map<string, ReferenceProduct>();

  for (const path of REFERENCE_PATHS) {
    const url = `${REFERENCE_BASE}${path}`;
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "ElectronicPoint-PriceSync/1.0" },
      });
      if (!res.ok) {
        console.warn(`No se pudo obtener ${url} (${res.status})`);
        continue;
      }
      const html = await res.text();
      for (const product of parseProductsFromHtml(html)) {
        catalog.set(product.slug, product);
      }
    } catch (err) {
      console.warn(`Error al obtener ${url}:`, err);
    }
  }

  return catalog;
}

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

async function main() {
  const prisma = new PrismaClient();

  console.log("Obteniendo precios de referencia desde electronicpoint.com.ar...\n");
  const reference = await fetchReferenceCatalog();
  console.log(`Productos encontrados en referencia: ${reference.size}\n`);

  const localProducts = await prisma.product.findMany({
    where: { category: { slug: CATEGORY_SLUG } },
    select: { id: true, slug: true, name: true, price: true },
  });

  const updated: {
    name: string;
    slug: string;
    oldPrice: number | null;
    newPrice: number;
  }[] = [];
  const unchanged: { name: string; slug: string; price: number | null }[] = [];
  const notInReference: { name: string; slug: string; price: number | null }[] = [];
  const failed: { name: string; slug: string; reason: string }[] = [];
  const missingInLocal: ReferenceProduct[] = [];

  const localBySlug = new Map(localProducts.map((p) => [p.slug, p]));
  const matchedSlugs = new Set<string>();

  for (const local of localProducts) {
    let ref = reference.get(local.slug);

    if (!ref) {
      const normalizedLocal = normalizeName(local.name);
      ref = [...reference.values()].find(
        (r) => normalizeName(r.name) === normalizedLocal,
      );
    }

    if (!ref) {
      notInReference.push({
        name: local.name,
        slug: local.slug,
        price: local.price,
      });
      continue;
    }

    matchedSlugs.add(ref.slug);

    if (local.price === ref.price) {
      unchanged.push({ name: local.name, slug: local.slug, price: local.price });
      continue;
    }

    try {
      await prisma.product.update({
        where: { id: local.id },
        data: { price: ref.price },
      });
      updated.push({
        name: local.name,
        slug: local.slug,
        oldPrice: local.price,
        newPrice: ref.price,
      });
    } catch {
      failed.push({
        name: local.name,
        slug: local.slug,
        reason: "Error al guardar en base de datos",
      });
    }
  }

  for (const ref of reference.values()) {
    if (!localBySlug.has(ref.slug)) {
      const byName = localProducts.find(
        (p) => normalizeName(p.name) === normalizeName(ref.name),
      );
      if (!byName) {
        missingInLocal.push(ref);
      }
    }
  }

  console.log("═══════════════════════════════════════════");
  console.log(" RESUMEN — Sincronización de precios Accesorios");
  console.log("═══════════════════════════════════════════\n");
  console.log(`Productos locales (accesorios1): ${localProducts.length}`);
  console.log(`Productos en referencia:       ${reference.size}`);
  console.log(`Actualizados:                  ${updated.length}`);
  console.log(`Sin cambios (mismo precio):    ${unchanged.length}`);
  console.log(`No encontrados en referencia:  ${notInReference.length}`);
  console.log(`Faltan en tu tienda:           ${missingInLocal.length}`);
  console.log(`No pudieron actualizarse:      ${failed.length}\n`);

  if (updated.length > 0) {
    console.log("── Productos actualizados ──");
    for (const p of updated) {
      const oldLabel = p.oldPrice == null ? "Consultar" : `$${p.oldPrice.toLocaleString("es-AR")}`;
      console.log(`• ${p.name}`);
      console.log(`  ${oldLabel} → $${p.newPrice.toLocaleString("es-AR")}`);
    }
    console.log("");
  }

  if (failed.length > 0) {
    console.log("── No pudieron actualizarse ──");
    for (const p of failed) {
      console.log(`• ${p.name} (${p.slug}): ${p.reason}`);
    }
    console.log("");
  }

  if (missingInLocal.length > 0) {
    console.log("── En referencia pero NO en tu tienda (no creados) ──");
    for (const p of missingInLocal) {
      console.log(`• ${p.name} — $${p.price.toLocaleString("es-AR")} (${p.slug})`);
    }
    console.log("");
  }

  if (notInReference.length > 0) {
    console.log("── En tu tienda pero NO en referencia (sin modificar) ──");
    for (const p of notInReference) {
      const priceLabel = p.price == null ? "Consultar" : `$${p.price.toLocaleString("es-AR")}`;
      console.log(`• ${p.name} — ${priceLabel} (${p.slug})`);
    }
    console.log("");
  }

  if (unchanged.length > 0 && updated.length === 0) {
    console.log("── Ya tenían el precio correcto ──");
    for (const p of unchanged) {
      const priceLabel = p.price == null ? "Consultar" : `$${p.price.toLocaleString("es-AR")}`;
      console.log(`• ${p.name} — ${priceLabel}`);
    }
  }

  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
