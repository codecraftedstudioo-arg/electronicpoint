/**
 * Completa galerías de imágenes de cargadores desde electronicpoint.com.ar
 * Uso: npm run sync:cargadores-galleries
 */

import { PrismaClient } from "@prisma/client";
import {
  extractProductGalleryImages,
  galleryUrlsMatch,
  normalizeImageUrl,
} from "../lib/reference-product-images";

const REFERENCE_BASE = "https://electronicpoint.com.ar";
const DELAY_MS = 350;

type Report = {
  updated: { slug: string; name: string; before: number; after: number }[];
  noAdditional: { slug: string; name: string; count: number }[];
  failed: { slug: string; name: string; reason: string }[];
  totalImagesImported: number;
};

const prisma = new PrismaClient();

function isCharger(product: { name: string; subcategory: string | null }) {
  const name = product.name.toLowerCase();
  return name.includes("cargador") || product.subcategory === "cargadores";
}

async function fetchHtml(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { "User-Agent": "ElectronicPoint-CargadoresGallerySync/1.0" },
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

async function validateGallery(urls: string[]): Promise<string[]> {
  const valid: string[] = [];
  for (const url of urls) {
    const ok = await verifyImage(url);
    if (ok) valid.push(normalizeImageUrl(url));
    else throw new Error(`Imagen no accesible: ${url}`);
  }
  return valid;
}

async function updateGallery(productId: string, images: string[]) {
  await prisma.productImage.deleteMany({ where: { productId } });
  for (let i = 0; i < images.length; i++) {
    await prisma.productImage.create({
      data: { productId, url: images[i], sortOrder: i },
    });
  }
}

async function main() {
  const report: Report = {
    updated: [],
    noAdditional: [],
    failed: [],
    totalImagesImported: 0,
  };

  const products = await prisma.product.findMany({
    include: { images: { orderBy: { sortOrder: "asc" } } },
    orderBy: { name: "asc" },
  });

  const chargers = products.filter(isCharger);

  console.log("Sincronizando galerías de Cargadores desde electronicpoint.com.ar\n");
  console.log(`Productos cargadores en base: ${chargers.length}\n`);

  for (const product of chargers) {
    const currentUrls = product.images.map((img) => normalizeImageUrl(img.url));
    const url = `${REFERENCE_BASE}/productos/${product.slug}/`;

    try {
      console.log(`Procesando: ${product.name}…`);
      const html = await fetchHtml(url);
      const referenceUrls = await validateGallery(extractProductGalleryImages(html));

      if (referenceUrls.length === 0) {
        report.failed.push({
          slug: product.slug,
          name: product.name,
          reason: "Sin imágenes en la página de referencia",
        });
        continue;
      }

      if (galleryUrlsMatch(currentUrls, referenceUrls)) {
        if (referenceUrls.length <= 1) {
          report.noAdditional.push({
            slug: product.slug,
            name: product.name,
            count: referenceUrls.length,
          });
          console.log(`  · sin imágenes adicionales en referencia (${referenceUrls.length})`);
        } else {
          console.log(`  · galería ya completa (${referenceUrls.length} imágenes)`);
        }
        continue;
      }

      if (referenceUrls.length <= currentUrls.length && referenceUrls.length === 1) {
        report.noAdditional.push({
          slug: product.slug,
          name: product.name,
          count: referenceUrls.length,
        });
        console.log(`  · referencia con 1 sola imagen`);
        if (!galleryUrlsMatch(currentUrls, referenceUrls)) {
          await updateGallery(product.id, referenceUrls);
          report.updated.push({
            slug: product.slug,
            name: product.name,
            before: currentUrls.length,
            after: referenceUrls.length,
          });
          report.totalImagesImported += referenceUrls.length;
        }
        continue;
      }

      await updateGallery(product.id, referenceUrls);
      report.updated.push({
        slug: product.slug,
        name: product.name,
        before: currentUrls.length,
        after: referenceUrls.length,
      });
      report.totalImagesImported += referenceUrls.length;
      console.log(
        `  ✓ ${currentUrls.length} → ${referenceUrls.length} imágenes`,
      );
    } catch (err) {
      report.failed.push({
        slug: product.slug,
        name: product.name,
        reason: err instanceof Error ? err.message : "Error desconocido",
      });
      console.log(`  ✗ ${err instanceof Error ? err.message : "Error"}`);
    }

    await new Promise((r) => setTimeout(r, DELAY_MS));
  }

  console.log("\n═══════════════════════════════════════════");
  console.log(" INFORME — Galerías Cargadores");
  console.log("═══════════════════════════════════════════\n");
  console.log(`Productos actualizados:              ${report.updated.length}`);
  console.log(`Total imágenes importadas:         ${report.totalImagesImported}`);
  console.log(
    `Sin imágenes adicionales (referencia): ${report.noAdditional.length}`,
  );
  console.log(`No completados:                    ${report.failed.length}\n`);

  if (report.updated.length > 0) {
    console.log("── Actualizados ──");
    for (const item of report.updated) {
      console.log(
        `• ${item.name} (${item.slug}): ${item.before} → ${item.after} imágenes`,
      );
    }
    console.log("");
  }

  if (report.noAdditional.length > 0) {
    console.log("── Sin imágenes adicionales en referencia ──");
    for (const item of report.noAdditional) {
      console.log(`• ${item.name} (${item.slug}): ${item.count} imagen(es)`);
    }
    console.log("");
  }

  if (report.failed.length > 0) {
    console.log("── No completados ──");
    for (const item of report.failed) {
      console.log(`• ${item.name} (${item.slug}): ${item.reason}`);
    }
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
