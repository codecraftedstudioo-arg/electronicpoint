/**
 * Auditoría e importación completa del catálogo desde electronicpoint.com.ar
 * Uso: npm run sync:catalog
 *      npm run sync:catalog -- --dry-run
 *      npm run sync:catalog -- --no-deactivate
 */

import { mkdirSync, writeFileSync } from "fs";
import { join } from "path";
import { CATEGORY_META } from "@/data/navigation";
import { buildListingPaths, resolveProductTaxonomy } from "@/lib/catalog-sync-mapping";
import { prisma } from "@/lib/db";
import {
  fetchReferenceHtml,
  normalizeProductName,
  parseCatalogFromHtml,
  parseProductDetail,
  REFERENCE_BASE,
  type ReferenceProductSummary,
  verifyImageUrl,
} from "@/lib/reference-product-parser";
import { galleryUrlsMatch, normalizeImageUrl } from "@/lib/reference-product-images";
import { syncAccesoriosSubcategories } from "./sync-accesorios-subcategories";

const DELAY_MS = 350;
const dryRun = process.argv.includes("--dry-run");
const skipDeactivate = process.argv.includes("--no-deactivate");

type SyncReport = {
  startedAt: string;
  finishedAt: string;
  dryRun: boolean;
  referenceProductCount: number;
  localProductCountBefore: number;
  localProductCountAfter: number;
  imported: { slug: string; name: string; category: string }[];
  updated: { slug: string; name: string; fields: string[] }[];
  imagesImported: number;
  failed: { slug: string; name: string; reason: string }[];
  skipped: { slug: string; name: string; reason: string }[];
  referenceOnlySlugs: string[];
  localOnlySlugs: string[];
  deactivated: { slug: string; name: string }[];
  synced: boolean;
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function ensureCategories(): Promise<Map<string, string>> {
  const map = new Map<string, string>();

  for (const [slug, meta] of Object.entries(CATEGORY_META)) {
    const cat = await prisma.category.upsert({
      where: { slug },
      update: {
        title: meta.title,
        description: meta.description,
      },
      create: {
        slug,
        title: meta.title,
        description: meta.description,
        sortOrder: Object.keys(CATEGORY_META).indexOf(slug),
      },
    });
    map.set(slug, cat.id);
  }

  await syncAccesoriosSubcategories();
  return map;
}

async function fetchReferenceCatalog(): Promise<Map<string, ReferenceProductSummary>> {
  const catalog = new Map<string, ReferenceProductSummary>();
  const paths = buildListingPaths();

  for (const path of paths) {
    const url = `${REFERENCE_BASE}${path}`;
    try {
      const html = await fetchReferenceHtml(url);
      for (const product of parseCatalogFromHtml(html, path)) {
        const existing = catalog.get(product.slug);
        if (existing) {
          if (!existing.sourcePaths.includes(path)) {
            existing.sourcePaths.push(path);
          }
        } else {
          catalog.set(product.slug, product);
        }
      }
      console.log(`  ${path} → ${parseCatalogFromHtml(html, path).length} productos`);
      await sleep(200);
    } catch (err) {
      console.warn(`  ⚠ No se pudo obtener ${url}:`, err);
    }
  }

  return catalog;
}

function hasText(value: string | null | undefined): boolean {
  return Boolean(value?.trim());
}

async function validateImages(urls: string[]): Promise<string[]> {
  const valid: string[] = [];
  for (const url of urls) {
    const ok = await verifyImageUrl(url);
    if (ok) valid.push(normalizeImageUrl(url));
  }
  return valid;
}

async function findLocalProduct(
  slug: string,
  name: string,
): Promise<
  | (Awaited<ReturnType<typeof prisma.product.findUnique>> & {
      images: { url: string; sortOrder: number }[];
    })
  | null
> {
  const bySlug = await prisma.product.findUnique({
    where: { slug },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });
  if (bySlug) return bySlug;

  const normalized = normalizeProductName(name);
  const all = await prisma.product.findMany({
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });
  return (
    all.find((p) => normalizeProductName(p.name) === normalized) ?? null
  );
}

async function upsertFromReference(
  summary: ReferenceProductSummary,
  categoryMap: Map<string, string>,
  report: SyncReport,
) {
  const productUrl = `${REFERENCE_BASE}/productos/${summary.slug}/`;
  const html = await fetchReferenceHtml(productUrl);
  const detail = parseProductDetail(html, summary.slug);
  const taxonomy = resolveProductTaxonomy(detail, summary.sourcePaths);
  const categoryId = categoryMap.get(taxonomy.categorySlug);

  if (!categoryId) {
    report.failed.push({
      slug: summary.slug,
      name: detail.name,
      reason: `Categoría desconocida: ${taxonomy.categorySlug}`,
    });
    return;
  }

  const validImages = await validateImages(detail.images);
  if (validImages.length === 0) {
    report.failed.push({
      slug: summary.slug,
      name: detail.name,
      reason: "Sin imágenes válidas en la galería de referencia",
    });
    return;
  }

  const existing = await findLocalProduct(summary.slug, detail.name);
  const baseData = {
    name: detail.name,
    price: detail.price,
    compareAtPrice: detail.compareAtPrice,
    discount: detail.discount,
    stock: detail.stock,
    inStock: detail.inStock,
    freeShipping: detail.freeShipping,
    brand: detail.brand,
    battery: taxonomy.battery,
    subcategory: taxonomy.subcategory,
    categoryId,
    active: true,
  };

  if (!existing) {
    if (dryRun) {
      report.imported.push({
        slug: detail.slug,
        name: detail.name,
        category: taxonomy.categorySlug,
      });
      report.imagesImported += validImages.length;
      return;
    }

    await prisma.product.create({
      data: {
        slug: detail.slug,
        ...baseData,
        description: detail.description,
        specifications: detail.specifications,
        featured: taxonomy.categorySlug === "iphone-usados",
        images: {
          create: validImages.map((url, i) => ({ url, sortOrder: i })),
        },
      },
    });

    report.imported.push({
      slug: detail.slug,
      name: detail.name,
      category: taxonomy.categorySlug,
    });
    report.imagesImported += validImages.length;
    return;
  }

  const updatedFields: string[] = [];
  const updateData: Record<string, unknown> = {};

  const assign = (field: string, next: unknown, force = true) => {
    const current = (existing as Record<string, unknown>)[field];
    if (force || current == null || current === "" || current === 0) {
      if (current !== next) {
        updateData[field] = next;
        updatedFields.push(field);
      }
    }
  };

  assign("name", detail.name);
  assign("price", detail.price);
  assign("compareAtPrice", detail.compareAtPrice);
  assign("discount", detail.discount);
  assign("stock", detail.stock);
  assign("inStock", detail.inStock);
  assign("freeShipping", detail.freeShipping);
  assign("brand", detail.brand, !hasText(existing.brand));
  assign("battery", taxonomy.battery, existing.battery == null);
  assign("subcategory", taxonomy.subcategory, !hasText(existing.subcategory));
  assign("categoryId", categoryId);

  if (!existing.active) {
    updateData.active = true;
    updatedFields.push("active");
  }

  if (!hasText(existing.description) && hasText(detail.description)) {
    updateData.description = detail.description;
    updatedFields.push("description");
  }

  if (!hasText(existing.specifications) && hasText(detail.specifications)) {
    updateData.specifications = detail.specifications;
    updatedFields.push("specifications");
  }

  const currentImageUrls = existing.images.map((img) => img.url);
  const needsGalleryUpdate =
    validImages.length > currentImageUrls.length ||
    !galleryUrlsMatch(currentImageUrls, validImages);

  if (needsGalleryUpdate) {
    updatedFields.push("images");
    report.imagesImported += validImages.length;
  }

  if (updatedFields.length === 0) {
    report.skipped.push({
      slug: existing.slug,
      name: existing.name,
      reason: "Ya sincronizado",
    });
    return;
  }

  if (dryRun) {
    report.updated.push({
      slug: existing.slug,
      name: existing.name,
      fields: updatedFields,
    });
    return;
  }

  await prisma.product.update({
    where: { id: existing.id },
    data: updateData,
  });

  if (needsGalleryUpdate) {
    await prisma.productImage.deleteMany({ where: { productId: existing.id } });
    for (let i = 0; i < validImages.length; i++) {
      await prisma.productImage.create({
        data: {
          productId: existing.id,
          url: validImages[i],
          sortOrder: i,
        },
      });
    }
  }

  report.updated.push({
    slug: existing.slug,
    name: existing.name,
    fields: updatedFields,
  });
}

async function deactivateObsoleteProducts(
  referenceSlugs: Set<string>,
  report: SyncReport,
) {
  const obsolete = await prisma.product.findMany({
    where: {
      active: true,
      slug: { notIn: [...referenceSlugs] },
    },
    select: { id: true, slug: true, name: true },
  });

  for (const product of obsolete) {
    if (dryRun) {
      report.deactivated.push({ slug: product.slug, name: product.name });
      continue;
    }

    await prisma.product.update({
      where: { id: product.id },
      data: { active: false, inStock: false, stock: 0 },
    });
    report.deactivated.push({ slug: product.slug, name: product.name });
  }
}

function printReport(report: SyncReport) {
  console.log("\n═══════════════════════════════════════════");
  console.log(" INFORME — Sincronización de catálogo");
  console.log("═══════════════════════════════════════════\n");
  console.log(`Modo:                         ${report.dryRun ? "dry-run" : "importación"}`);
  console.log(`Productos en referencia:        ${report.referenceProductCount}`);
  console.log(`Productos locales (antes):      ${report.localProductCountBefore}`);
  console.log(`Productos locales (después):    ${report.localProductCountAfter}`);
  console.log(`Nuevos importados:              ${report.imported.length}`);
  console.log(`Actualizados:                   ${report.updated.length}`);
  console.log(`Sin cambios:                    ${report.skipped.length}`);
  console.log(`Imágenes importadas/actualiz.: ${report.imagesImported}`);
  console.log(`No importados:                  ${report.failed.length}`);
  console.log(`Solo en referencia:             ${report.referenceOnlySlugs.length}`);
  console.log(`Solo en tienda local:           ${report.localOnlySlugs.length}`);
  console.log(`Desactivados (obsoletos):       ${report.deactivated.length}`);
  console.log(
    `Catálogo sincronizado:          ${report.synced ? "SÍ ✓" : "PARCIAL — revisar fallos"}`,
  );

  if (report.imported.length > 0) {
    console.log("\n── Nuevos importados ──");
    for (const item of report.imported) {
      console.log(`• ${item.name} [${item.category}] (${item.slug})`);
    }
  }

  if (report.updated.length > 0) {
    console.log("\n── Actualizados ──");
    for (const item of report.updated) {
      console.log(`• ${item.name} — ${item.fields.join(", ")}`);
    }
  }

  if (report.failed.length > 0) {
    console.log("\n── No importados ──");
    for (const item of report.failed) {
      console.log(`• ${item.name} (${item.slug}): ${item.reason}`);
    }
  }

  if (report.localOnlySlugs.length > 0) {
    console.log("\n── Solo en tu tienda (no en referencia) ──");
    for (const slug of report.localOnlySlugs) {
      console.log(`• ${slug}`);
    }
  }

  if (report.deactivated.length > 0) {
    console.log("\n── Desactivados (ya no están en referencia) ──");
    for (const item of report.deactivated) {
      console.log(`• ${item.name} (${item.slug})`);
    }
  }
}

async function main() {
  const startedAt = new Date().toISOString();
  mkdirSync(join(process.cwd(), "reports"), { recursive: true });

  console.log(
    `${dryRun ? "[DRY-RUN] " : ""}Auditoría de catálogo — electronicpoint.com.ar\n`,
  );

  const localBefore = await prisma.product.count();
  const categoryMap = await ensureCategories();

  console.log("Obteniendo listados de referencia...\n");
  const reference = await fetchReferenceCatalog();
  console.log(`\nProductos únicos en referencia: ${reference.size}\n`);

  const report: SyncReport = {
    startedAt,
    finishedAt: "",
    dryRun,
    referenceProductCount: reference.size,
    localProductCountBefore: localBefore,
    localProductCountAfter: localBefore,
    imported: [],
    updated: [],
    imagesImported: 0,
    failed: [],
    skipped: [],
    referenceOnlySlugs: [],
    localOnlySlugs: [],
    deactivated: [],
    synced: false,
  };

  let index = 0;
  for (const summary of reference.values()) {
    index += 1;
    console.log(`[${index}/${reference.size}] ${summary.name}`);
    try {
      if (!dryRun && !categoryMap.has("iphone-usados")) {
        throw new Error("Categorías no inicializadas");
      }
      await upsertFromReference(summary, categoryMap, report);
      await sleep(DELAY_MS);
    } catch (err) {
      report.failed.push({
        slug: summary.slug,
        name: summary.name,
        reason: err instanceof Error ? err.message : "Error desconocido",
      });
    }
  }

  const localProducts = await prisma.product.findMany({ select: { slug: true } });
  const localSlugs = new Set(localProducts.map((p) => p.slug));
  const referenceSlugs = new Set(reference.keys());

  report.referenceOnlySlugs = [...referenceSlugs].filter((s) => !localSlugs.has(s));
  report.localOnlySlugs = [...localSlugs].filter((s) => !referenceSlugs.has(s));

  if (!skipDeactivate) {
    console.log("\nDesactivando productos obsoletos...\n");
    await deactivateObsoleteProducts(referenceSlugs, report);
  } else {
    console.log("\n(Omitiendo desactivación: --no-deactivate)\n");
  }

  report.localProductCountAfter = await prisma.product.count();
  report.finishedAt = new Date().toISOString();
  report.synced =
    report.failed.length === 0 && report.referenceOnlySlugs.length === 0;

  mkdirSync(join(process.cwd(), "reports"), { recursive: true });
  const reportPath = join(
    process.cwd(),
    "reports",
    `catalog-sync-${Date.now()}.json`,
  );
  writeFileSync(reportPath, JSON.stringify(report, null, 2), "utf8");

  printReport(report);
  console.log(`\nInforme guardado en: ${reportPath}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
