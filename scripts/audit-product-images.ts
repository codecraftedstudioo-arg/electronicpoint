/**
 * Audita imágenes del catálogo: sin imagen, placeholder o URL rota.
 * Uso: npx tsx scripts/audit-product-images.ts
 */

import { prisma } from "@/lib/db";
import { verifyImageUrl } from "@/lib/reference-product-parser";

const PLACEHOLDER_PATTERNS = [
  /empty-placeholder/i,
  /placeholder\.png/i,
  /no-image/i,
  /default-product/i,
];

function isPlaceholderUrl(url: string): boolean {
  return PLACEHOLDER_PATTERNS.some((re) => re.test(url));
}

async function main() {
  const products = await prisma.product.findMany({
    where: { active: true },
    include: { images: { orderBy: { sortOrder: "asc" } }, category: true },
    orderBy: { name: "asc" },
  });

  const noImages: typeof products = [];
  const placeholderOnly: { product: (typeof products)[0]; urls: string[] }[] = [];
  const broken: { product: (typeof products)[0]; urls: string[] }[] = [];
  const ok: typeof products = [];

  for (const product of products) {
    if (product.images.length === 0) {
      noImages.push(product);
      continue;
    }

    const urls = product.images.map((img) => img.url);
    const allPlaceholder = urls.every(isPlaceholderUrl);
    if (allPlaceholder) {
      placeholderOnly.push({ product, urls });
      continue;
    }

    const badUrls: string[] = [];
    for (const url of urls) {
      if (isPlaceholderUrl(url)) {
        badUrls.push(url);
        continue;
      }
      const valid = await verifyImageUrl(url);
      if (!valid) badUrls.push(url);
    }

    if (badUrls.length === urls.length) {
      broken.push({ product, urls: badUrls });
    } else if (badUrls.length > 0) {
      broken.push({ product, urls: badUrls });
    } else {
      ok.push(product);
    }
  }

  console.log(`\n=== Auditoría de imágenes (${products.length} productos activos) ===\n`);
  console.log(`OK: ${ok.length}`);
  console.log(`Sin imágenes: ${noImages.length}`);
  console.log(`Solo placeholder: ${placeholderOnly.length}`);
  console.log(`URLs rotas/placeholder parcial: ${broken.length}`);

  if (noImages.length) {
    console.log("\n--- SIN IMÁGENES ---");
    for (const p of noImages) {
      console.log(`  ${p.slug} | ${p.name} | ${p.category.slug}`);
    }
  }

  if (placeholderOnly.length) {
    console.log("\n--- SOLO PLACEHOLDER ---");
    for (const { product, urls } of placeholderOnly) {
      console.log(`  ${product.slug} | ${product.name}`);
      urls.forEach((u) => console.log(`    ${u}`));
    }
  }

  if (broken.length) {
    console.log("\n--- URLs ROTAS O PLACEHOLDER ---");
    for (const { product, urls } of broken) {
      console.log(`  ${product.slug} | ${product.name}`);
      urls.forEach((u) => console.log(`    ${u}`));
    }
  }

  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
