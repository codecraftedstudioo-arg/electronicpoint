import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, requireAdminPermission } from "@/lib/admin-api";
import { revalidateCatalogCache } from "@/lib/cache";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      category: true,
    },
  });

  if (!product) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }

  return NextResponse.json(product);
}

export async function PUT(request: Request, { params }: Params) {
  const { error } = await requireAdminPermission("products:write");
  if (error) return error;

  const { id } = await params;
  const body = await request.json();

  await prisma.productImage.deleteMany({ where: { productId: id } });

  const product = await prisma.product.update({
    where: { id },
    data: {
      slug: body.slug,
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

  await revalidateCatalogCache();
  return NextResponse.json(product);
}

export async function DELETE(_request: Request, { params }: Params) {
  const { error } = await requireAdminPermission("products:write");
  if (error) return error;

  const { id } = await params;
  await prisma.product.delete({ where: { id } });
  await revalidateCatalogCache();
  return NextResponse.json({ ok: true });
}
