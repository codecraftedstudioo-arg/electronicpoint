import { NextResponse } from "next/server";
import { parseCreateOrderPayload } from "@/lib/order-payload";
import { createOrderFromPayload } from "@/lib/order-service";
import { toPublicOrderSummary } from "@/lib/order-lookup";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = parseCreateOrderPayload(body);

    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Datos inválidos";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const { order, payment } = await createOrderFromPayload(parsed.data);

    return NextResponse.json({
      ok: true,
      order: toPublicOrderSummary(order),
      payment: {
        success: payment.success,
        message: payment.message,
        paymentUrl: payment.paymentUrl,
        instructions: payment.instructions,
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "No se pudo crear el pedido";
    const clientErrors = [
      "vacío",
      "Completá",
      "Seleccioná",
      "inválido",
      "disponible",
      "Stock insuficiente",
      "Cantidad inválida",
      "Cupón",
      "Email",
      "Nombre",
      "Teléfono",
      "Dirección",
    ];
    const status = clientErrors.some((token) => message.includes(token)) ? 400 : 500;
    if (status === 500) console.error(e);
    return NextResponse.json({ error: message }, { status });
  }
}
