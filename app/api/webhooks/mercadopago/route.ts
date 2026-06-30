import { NextResponse } from "next/server";

/** Webhook placeholder for Mercado Pago payment notifications. */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.info("[mercadopago-webhook]", JSON.stringify(body));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
