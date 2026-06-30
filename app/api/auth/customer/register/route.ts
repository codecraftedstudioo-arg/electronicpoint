import { NextResponse } from "next/server";
import {
  createCustomerSession,
  registerCustomer,
  verifyCustomerPassword,
} from "@/lib/customer-auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      phone?: string;
    };

    if (!body.name?.trim() || !body.email?.trim() || !body.password?.trim()) {
      return NextResponse.json({ error: "Completá todos los campos" }, { status: 400 });
    }

    if (body.password.length < 8) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 8 caracteres" },
        { status: 400 },
      );
    }

    const user = await registerCustomer({
      name: body.name,
      email: body.email,
      password: body.password,
      phone: body.phone,
    });

    await createCustomerSession(user.id);
    return NextResponse.json({ ok: true, user });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo registrar";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
