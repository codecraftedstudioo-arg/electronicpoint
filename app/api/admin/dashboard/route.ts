import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-api";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const [products, orders, categories, pendingOrders, revenue] =
    await Promise.all([
      prisma.product.count(),
      prisma.order.count(),
      prisma.category.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.aggregate({ _sum: { total: true } }),
    ]);

  const recentOrders = await prisma.order.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  return NextResponse.json({
    stats: {
      products,
      orders,
      categories,
      pendingOrders,
      revenue: revenue._sum.total ?? 0,
    },
    recentOrders,
  });
}
