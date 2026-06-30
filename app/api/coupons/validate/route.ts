import { NextResponse } from "next/server";
import { validateCoupon } from "@/lib/coupon-service";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { code?: string; subtotal?: number };
    const code = body.code?.trim() ?? "";
    const subtotal = Number(body.subtotal ?? 0);

    if (!code || subtotal <= 0) {
      return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
    }

    const result = await validateCoupon(code, subtotal);
    if (!result.valid) {
      return NextResponse.json({ ok: false, error: result.message ?? "Cupón inválido" });
    }

    return NextResponse.json({
      ok: true,
      code: result.code,
      discountAmount: result.discountAmount,
    });
  } catch (error) {
    console.error("[coupon-validate]", error);
    return NextResponse.json({ error: "No se pudo validar el cupón" }, { status: 500 });
  }
}
