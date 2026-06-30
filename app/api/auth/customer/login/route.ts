import { NextResponse } from "next/server";
import { createCustomerSession, verifyCustomerPassword } from "@/lib/customer-auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    if (!body.email?.trim() || !body.password?.trim()) {
      return NextResponse.json({ error: "Email y contraseña requeridos" }, { status: 400 });
    }

    const user = await verifyCustomerPassword(body.email, body.password);
    if (!user) {
      return NextResponse.json({ error: "Email o contraseña incorrectos" }, { status: 401 });
    }

    await createCustomerSession(user.id);
    return NextResponse.json({ ok: true, user });
  } catch {
    return NextResponse.json({ error: "No se pudo iniciar sesión" }, { status: 500 });
  }
}
