import { NextResponse } from "next/server";
import { getOrderByNumber, toPublicOrderSummary } from "@/lib/order-lookup";

type RouteContext = { params: Promise<{ orderNumber: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { orderNumber } = await context.params;
  const normalized = decodeURIComponent(orderNumber).trim();

  if (!normalized || normalized.length > 40) {
    return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 });
  }

  const order = await getOrderByNumber(normalized);
  if (!order) {
    return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, order: toPublicOrderSummary(order) });
}
