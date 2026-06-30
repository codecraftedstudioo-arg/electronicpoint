import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-api";
import { slugify } from "@/lib/product-mapper";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const products = await prisma.product.findMany({
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      category: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(products);
}

export async function POST(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await request.json();
  const slug = body.slug || `${slugify(body.name)}-${Date.now().toString(36)}`;

  const product = await prisma.product.create({
    data: {
      slug,
      name: body.name,
      description: body.description ?? "",
      specifications: body.specifications ?? "",
      price: body.price ?? null,
      compareAtPrice: body.compareAtPrice ?? null,
      discount: body.discount ?? 0,
      inStock: body.inStock ?? true,
      stock: body.stock ?? 0,
      freeShipping: body.freeShipping ?? false,
      battery: body.battery ?? null,
      brand: body.brand ?? null,
      featured: body.featured ?? false,
      active: body.active ?? true,
      subcategory: body.subcategory ?? null,
      categoryId: body.categoryId,
      images: {
        create: (body.images as string[] | undefined)?.map((url, i) => ({
          url,
          sortOrder: i,
        })),
      },
    },
    include: { images: true, category: true },
  });

  return NextResponse.json(product, { status: 201 });
}
