import { fileURLToPath } from "url";
import { prisma } from "@/lib/db";
import {
  ACCESORIOS_ROOT_SLUG,
  ACCESORIOS_SUBCATEGORIES,
  getAccesoriosSubcategoryDbSlug,
} from "@/lib/accesorios-catalog";

const REMOVED_SUBCATEGORY_SLUGS = [
  "mouse",
  "teclados",
  "parlantes",
  "fundas",
  "vidrios-templados",
  "otros",
  "otros-accesorios",
] as const;

export async function syncAccesoriosSubcategories() {
  const parent = await prisma.category.findUnique({
    where: { slug: ACCESORIOS_ROOT_SLUG },
  });

  if (!parent) {
    throw new Error(`Categoría padre "${ACCESORIOS_ROOT_SLUG}" no encontrada`);
  }

  const reassigned = await prisma.product.updateMany({
    where: {
      subcategory: { in: [...REMOVED_SUBCATEGORY_SLUGS] },
    },
    data: { subcategory: null },
  });

  if (reassigned.count > 0) {
    console.log(`✓ ${reassigned.count} producto(s) con subcategoría obsoleta limpiados`);
  }

  const validDbSlugs = new Set(
    ACCESORIOS_SUBCATEGORIES.map((s) => getAccesoriosSubcategoryDbSlug(s.slug)),
  );

  for (const sub of ACCESORIOS_SUBCATEGORIES) {
    const dbSlug = getAccesoriosSubcategoryDbSlug(sub.slug);
    await prisma.category.upsert({
      where: { slug: dbSlug },
      update: {
        title: sub.title,
        description: sub.description,
        parentId: parent.id,
        sortOrder: sub.sortOrder,
      },
      create: {
        slug: dbSlug,
        title: sub.title,
        description: sub.description,
        parentId: parent.id,
        sortOrder: sub.sortOrder,
      },
    });
  }

  const staleChildren = await prisma.category.findMany({
    where: { parentId: parent.id },
  });

  for (const child of staleChildren) {
    if (!validDbSlugs.has(child.slug)) {
      await prisma.category.delete({ where: { id: child.id } });
      console.log(`✓ Subcategoría eliminada: ${child.slug}`);
    }
  }

  console.log(`✓ ${ACCESORIOS_SUBCATEGORIES.length} subcategorías de Accesorios sincronizadas`);
}

async function main() {
  await syncAccesoriosSubcategories();
}

const isDirectRun = process.argv[1] === fileURLToPath(import.meta.url);

if (isDirectRun) {
  main()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(() => prisma.$disconnect());
}
