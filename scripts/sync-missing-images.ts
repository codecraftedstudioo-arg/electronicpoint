/**
 * Sincroniza SOLO imágenes faltantes, rotas o de menor calidad desde electronicpoint.com.ar
 * No modifica nombre, precio, stock, categoría ni otros campos del producto.
 * Uso: npx tsx scripts/sync-missing-images.ts
 *      npx tsx scripts/sync-missing-images.ts --dry-run
 */

import { mkdirSync, writeFileSync } from "fs";
import { join } from "path";
import { prisma } from "@/lib/db";
import {
  fetchReferenceHtml,
  parseProductDetail,
  REFERENCE_BASE,
  verifyImageUrl,
} from "@/lib/reference-product-parser";
import { galleryUrlsMatch, normalizeImageUrl } from "@/lib/reference-product-images";

const DELAY_MS = 350;
const dryRun = process.argv.includes("--dry-run");

const PLACEHOLDER_PATTERNS = [
  /empty-placeholder/i,
  /placeholder\.png/i,
  /no-image/i,
  /default-product/i,
];

function isPlaceholderUrl(url: string): boolean {
  return PLACEHOLDER_PATTERNS.some((re) => re.test(url));
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function validateImages(urls: string[]): Promise<string[]> {
  const valid: string[] = [];
  for (const url of urls) {
    if (isPlaceholderUrl(url)) continue;
    const ok = await verifyImageUrl(url);
    if (ok) valid.push(normalizeImageUrl(url));
  }
  return valid;
}

function needsImageUpdate(
  currentUrls: string[],
  referenceUrls: string[],
): { needed: boolean; reason: string } {
  if (currentUrls.length === 0) {
    return { needed: referenceUrls.length > 0, reason: "sin imágenes" };
  }

  const validCurrent = currentUrls.filter((u) => !isPlaceholderUrl(u));
  if (validCurrent.length === 0) {
    return { needed: referenceUrls.length > 0, reason: "solo placeholder" };
  }

  if (referenceUrls.length > validCurrent.length) {
    return {
      needed: true,
      reason: `galería incompleta (${validCurrent.length} → ${referenceUrls.length})`,
    };
  }

  const currentNorm = validCurrent.map(normalizeImageUrl);
  const refNorm = referenceUrls.map(normalizeImageUrl);

  if (!galleryUrlsMatch(currentNorm, refNorm.slice(0, currentNorm.length))) {
    const currentLowRes = currentNorm.every((u) => u.includes("-480-"));
    const refHighRes = refNorm.some((u) => u.includes("-1024-"));
    if (currentLowRes && refHighRes) {
      return { needed: true, reason: "resolución baja (480px)" };
    }
    return { needed: true, reason: "URLs no coinciden con referencia" };
  }

  const allLowRes = currentNorm.every((u) => !u.includes("-1024-"));
  const refHasHighRes = refNorm.some((u) => u.includes("-1024-"));
  if (allLowRes && refHasHighRes) {
    return { needed: true, reason: "upgrade a 1024px" };
  }

  return { needed: false, reason: "ok" };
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
  const products = await prisma.product.findMany({
    where: { active: true },
    include: { images: { orderBy: { sortOrder: "asc" } } },
    orderBy: { name: "asc" },
  });

  const report = {
    startedAt: new Date().toISOString(),
    dryRun,
    total: products.length,
    updated: [] as { slug: string; name: string; reason: string; before: number; after: number }[],
    skipped: [] as { slug: string; name: string; reason: string }[],
    failed: [] as { slug: string; name: string; reason: string }[],
    imagesImported: 0,
  };

  console.log(`\nSincronizando imágenes (${products.length} productos)${dryRun ? " [dry-run]" : ""}...\n`);

  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    const currentUrls = product.images.map((img) => img.url);
    process.stdout.write(`[${i + 1}/${products.length}] ${product.slug}... `);

    try {
      const html = await fetchReferenceHtml(`${REFERENCE_BASE}/productos/${product.slug}/`);
      const detail = parseProductDetail(html, product.slug);
      const referenceUrls = await validateImages(detail.images);

      if (referenceUrls.length === 0) {
        report.failed.push({
          slug: product.slug,
          name: product.name,
          reason: "Referencia sin imágenes válidas",
        });
        console.log("FAIL (sin ref)");
        await sleep(DELAY_MS);
        continue;
      }

      // Verificar URLs locales rotas
      let brokenLocal = false;
      for (const url of currentUrls) {
        if (isPlaceholderUrl(url)) {
          brokenLocal = true;
          break;
        }
        if (!(await verifyImageUrl(url))) {
          brokenLocal = true;
          break;
        }
      }

      const { needed, reason } = needsImageUpdate(currentUrls, referenceUrls);
      const shouldUpdate = needed || brokenLocal || currentUrls.length === 0;

      if (!shouldUpdate) {
        report.skipped.push({ slug: product.slug, name: product.name, reason: "ok" });
        console.log("skip");
        await sleep(DELAY_MS);
        continue;
      }

      const updateReason = brokenLocal ? "URL rota/placeholder" : reason;

      if (dryRun) {
        report.updated.push({
          slug: product.slug,
          name: product.name,
          reason: updateReason,
          before: currentUrls.length,
          after: referenceUrls.length,
        });
        report.imagesImported += referenceUrls.length;
        console.log(`UPDATE (${updateReason})`);
        await sleep(DELAY_MS);
        continue;
      }

      await updateGallery(product.id, referenceUrls);
      report.updated.push({
        slug: product.slug,
        name: product.name,
        reason: updateReason,
        before: currentUrls.length,
        after: referenceUrls.length,
      });
      report.imagesImported += referenceUrls.length;
      console.log(`OK (${updateReason})`);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      report.failed.push({ slug: product.slug, name: product.name, reason: message });
      console.log(`FAIL (${message})`);
    }

    await sleep(DELAY_MS);
  }

  report.finishedAt = new Date().toISOString();

  console.log("\n═══════════════════════════════════════════");
  console.log(` Actualizados: ${report.updated.length}`);
  console.log(` Sin cambios:  ${report.skipped.length}`);
  console.log(` Fallidos:     ${report.failed.length}`);
  console.log(` Imágenes:     ${report.imagesImported}`);
  console.log("═══════════════════════════════════════════\n");

  if (report.updated.length) {
    console.log("── Actualizados ──");
    for (const u of report.updated) {
      console.log(`• ${u.name} — ${u.reason} (${u.before} → ${u.after})`);
    }
  }

  if (report.failed.length) {
    console.log("\n── Fallidos ──");
    for (const f of report.failed) {
      console.log(`• ${f.name}: ${f.reason}`);
    }
  }

  const reportsDir = join(process.cwd(), "reports");
  mkdirSync(reportsDir, { recursive: true });
  const reportPath = join(reportsDir, `sync-missing-images-${Date.now()}.json`);
  writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log(`\nInforme: ${reportPath}`);

  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
