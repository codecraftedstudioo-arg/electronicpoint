/**
 * Reasigna productos de automóvil a la subcategoría Auto.
 * Uso: npm run migrate:auto
 */

import { isAutoProduct } from "@/lib/auto-catalog";
import { prisma } from "@/lib/db";

async function main() {
  const products = await prisma.product.findMany({
    where: { category: { slug: "accesorios1" } },
    select: { id: true, slug: true, name: true, subcategory: true },
  });

  const assigned: string[] = [];
  const skipped: string[] = [];

  for (const product of products) {
    if (!isAutoProduct({ ...product, subcategory: product.subcategory ?? undefined })) {
      skipped.push(product.name);
      continue;
    }

    if (product.subcategory === "auto") {
      skipped.push(`${product.name} (ya en Auto)`);
      continue;
    }

    await prisma.product.update({
      where: { id: product.id },
      data: { subcategory: "auto" },
    });
    assigned.push(`${product.name} (antes: ${product.subcategory ?? "—"})`);
  }

  console.log("═══════════════════════════════════════════");
  console.log(" Migración subcategoría Auto");
  console.log("═══════════════════════════════════════════\n");
  console.log(`Asignados a Auto: ${assigned.length}`);
  console.log(`Sin cambios:      ${skipped.length}\n`);

  if (assigned.length > 0) {
    console.log("── Reasignados ──");
    assigned.forEach((line) => console.log(`• ${line}`));
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
