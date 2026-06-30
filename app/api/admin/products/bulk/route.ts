import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-api";

type BulkAction =
  | "delete"
  | "setCategory"
  | "setBrand"
  | "setActive"
  | "setStock"
  | "adjustPricePercent";

export async function POST(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await request.json();
  const action = body.action as BulkAction;
  const ids = body.ids as string[] | undefined;
  const payload = body.payload ?? {};

  if (!Array.isArray(ids) || ids.length === 0) {
    return NextResponse.json({ error: "Sin productos seleccionados" }, { status: 400 });
  }

  switch (action) {
    case "delete": {
      await prisma.product.deleteMany({ where: { id: { in: ids } } });
      break;
    }
    case "setCategory": {
      if (!payload.categoryId) {
        return NextResponse.json({ error: "Categoría requerida" }, { status: 400 });
      }
      await prisma.product.updateMany({
        where: { id: { in: ids } },
        data: { categoryId: payload.categoryId },
      });
      break;
    }
    case "setBrand": {
      await prisma.product.updateMany({
        where: { id: { in: ids } },
        data: { brand: payload.brand?.trim() || null },
      });
      break;
    }
    case "setActive": {
      if (typeof payload.active !== "boolean") {
        return NextResponse.json({ error: "Estado inválido" }, { status: 400 });
      }
      await prisma.product.updateMany({
        where: { id: { in: ids } },
        data: { active: payload.active },
      });
      break;
    }
    case "setStock": {
      const stock = Number(payload.stock);
      if (Number.isNaN(stock) || stock < 0) {
        return NextResponse.json({ error: "Stock inválido" }, { status: 400 });
      }
      await prisma.product.updateMany({
        where: { id: { in: ids } },
        data: { stock, inStock: stock > 0 },
      });
      break;
    }
    case "adjustPricePercent": {
      const percent = Number(payload.percent);
      if (Number.isNaN(percent)) {
        return NextResponse.json({ error: "Porcentaje inválido" }, { status: 400 });
      }
      const products = await prisma.product.findMany({
        where: { id: { in: ids } },
        select: { id: true, price: true },
      });
      await prisma.$transaction(
        products.map((p) =>
          prisma.product.update({
            where: { id: p.id },
            data: {
              price:
                p.price != null
                  ? Math.max(0, Math.round(p.price * (1 + percent / 100)))
                  : null,
            },
          }),
        ),
      );
      break;
    }
    default:
      return NextResponse.json({ error: "Acción no válida" }, { status: 400 });
  }

  return NextResponse.json({ ok: true, count: ids.length });
}
