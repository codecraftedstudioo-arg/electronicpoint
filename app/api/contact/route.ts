import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { CONTACT_SUBJECTS, type ContactSubject } from "@/lib/contact-content";

const VALID_SUBJECTS = new Set(CONTACT_SUBJECTS.map((s) => s.id));

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const subject = String(body.subject ?? "").trim() as ContactSubject;
    const message = String(body.message ?? "").trim();
    const orderNumber = String(body.orderNumber ?? "").trim();

    if (!name || name.length < 2) {
      return NextResponse.json({ error: "Ingresá tu nombre" }, { status: 400 });
    }
    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ error: "Email inválido" }, { status: 400 });
    }
    if (!VALID_SUBJECTS.has(subject)) {
      return NextResponse.json({ error: "Seleccioná un motivo" }, { status: 400 });
    }
    if (!message || message.length < 10) {
      return NextResponse.json(
        { error: "El mensaje debe tener al menos 10 caracteres" },
        { status: 400 },
      );
    }

    const inquiry = await prisma.contactInquiry.create({
      data: { name, email, phone, subject, message, orderNumber },
    });

    return NextResponse.json({ ok: true, id: inquiry.id });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "No se pudo enviar la consulta" },
      { status: 500 },
    );
  }
}
