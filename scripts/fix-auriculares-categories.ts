/**
 * Reasigna productos mal categorizados fuera de Auriculares.
 * Uso: npx tsx scripts/fix-auriculares-categories.ts
 */

import { isAuricularProduct } from "@/lib/auriculares-catalog";
import { inferAccesoriosSubcategoryFromName } from "@/lib/catalog-sync-mapping";
import { prisma } from "@/lib/db";

async function main() {
  const accesorios = await prisma.category.findUnique({
    where: { slug: "accesorios1" },
  });

  if (!accesorios) {
    throw new Error('Categoría "accesorios1" no encontrada');
  }

  const misplaced = await prisma.product.findMany({
    where: { category: { slug: "auriculares" } },
    select: { id: true, slug: true, name: true, subcategory: true },
  });

  const moved: string[] = [];
  const kept: string[] = [];

  for (const product of misplaced) {
    if (isAuricularProduct(product.name, product.slug)) {
      await prisma.product.update({
        where: { id: product.id },
        data: { subcategory: "auriculares" },
      });
      kept.push(product.name);
      continue;
    }

    const subcategory = inferAccesoriosSubcategoryFromName(
      product.name,
      product.slug,
    );

    await prisma.product.update({
      where: { id: product.id },
      data: {
        categoryId: accesorios.id,
        subcategory,
      },
    });
    moved.push(`${product.name} → accesorios1/${subcategory}`);
  }

  const remaining = await prisma.product.count({
    where: { category: { slug: "auriculares" } },
  });

  console.log("═══════════════════════════════════════════");
  console.log(" Corrección categoría Auriculares");
  console.log("═══════════════════════════════════════════\n");
  console.log(`Auriculares válidos:  ${kept.length}`);
  console.log(`Reasignados:          ${moved.length}`);
  console.log(`Total en Auriculares: ${remaining}\n`);

  if (kept.length > 0) {
    console.log("── Permanecen en Auriculares ──");
    kept.forEach((name) => console.log(`• ${name}`));
    console.log("");
  }

  if (moved.length > 0) {
    console.log("── Movidos a Accesorios ──");
    moved.forEach((line) => console.log(`• ${line}`));
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
