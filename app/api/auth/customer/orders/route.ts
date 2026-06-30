import { NextResponse } from "next/server";
import { getCustomerSession } from "@/lib/customer-auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const user = await getCustomerSession();
  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { customerEmail: user.email },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: {
      orderNumber: true,
      total: true,
      status: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ orders });
}
