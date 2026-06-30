import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import productsData from "../data/products.json";
import { CATEGORY_META } from "../data/navigation";
import { syncAccesoriosSubcategories } from "../scripts/sync-accesorios-subcategories";

const prisma = new PrismaClient();

type JsonProduct = (typeof productsData)[number];

function primaryCategorySlug(p: JsonProduct): string {
  if (p.battery != null) return "iphone-usados";
  const accessory = p.categories.find(
    (c) => c === "accesorios1" || c === "apple" || c === "auriculares",
  );
  if (accessory) return accessory;
  if (p.categories.includes("iphone-usados")) return "iphone-usados";
  return p.categories[0] ?? "accesorios1";
}

function getAdminCredentials(): { username: string; password: string } {
  const isProd = process.env.NODE_ENV === "production";
  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (isProd) {
    if (!username || !password) {
      throw new Error(
        "ADMIN_USERNAME y ADMIN_PASSWORD son obligatorios al seedear en producción",
      );
    }
    if (password.length < 12) {
      throw new Error("ADMIN_PASSWORD debe tener al menos 12 caracteres en producción");
    }
    return { username, password };
  }

  const devUsername = username ?? "Electronicpoint";
  const devPassword = password ?? "Costarica5509";
  if (!password) {
    console.warn(
      "⚠ Usando contraseña de admin por defecto en desarrollo. Definí ADMIN_PASSWORD en .env",
    );
  }
  return { username: devUsername, password: devPassword };
}

async function main() {
  const { username, password } = getAdminCredentials();
  const passwordHash = await bcrypt.hash(password, 12);

  const legacyUsernames = ["admin"];
  for (const legacy of legacyUsernames) {
    if (legacy !== username) {
      await prisma.adminUser.deleteMany({ where: { username: legacy } });
    }
  }

  await prisma.adminUser.upsert({
    where: { username },
    update: { passwordHash },
    create: { username, passwordHash },
  });

  const categoryMap = new Map<string, string>();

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
    categoryMap.set(slug, cat.id);
  }

  await syncAccesoriosSubcategories();

  for (const p of productsData as JsonProduct[]) {
    const catSlug = primaryCategorySlug(p);
    const categoryId = categoryMap.get(catSlug);
    if (!categoryId) continue;

    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        price: p.price,
        discount: p.discount,
        inStock: p.inStock,
        stock: p.inStock ? 10 : 0,
        freeShipping: p.freeShipping,
        battery: p.battery,
        brand: p.brand,
        subcategory: p.subcategory,
        categoryId,
        active: true,
      },
      create: {
        slug: p.slug,
        name: p.name,
        price: p.price,
        discount: p.discount,
        inStock: p.inStock,
        stock: p.inStock ? 10 : 0,
        freeShipping: p.freeShipping,
        battery: p.battery,
        brand: p.brand,
        subcategory: p.subcategory,
        categoryId,
        active: true,
        featured: p.battery != null,
      },
    });

    await prisma.productImage.deleteMany({ where: { productId: product.id } });

    const urls = p.images?.length ? p.images : p.image ? [p.image] : [];
    for (let i = 0; i < urls.length; i++) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: urls[i],
          sortOrder: i,
        },
      });
    }
  }

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  await prisma.heroContent.upsert({
    where: { id: "hero" },
    update: {},
    create: { id: "hero" },
  });

  await prisma.coupon.upsert({
    where: { code: "BIENVENIDO10" },
    update: { active: true },
    create: {
      code: "BIENVENIDO10",
      type: "percent",
      value: 10,
      minSubtotal: 50000,
      active: true,
    },
  });

  console.log(`Seed OK — admin user: ${username}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
