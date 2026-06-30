import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-api";
import { pickHeroContentUpdate } from "@/lib/admin-payloads";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const hero = await prisma.heroContent.findUnique({ where: { id: "hero" } });
  return NextResponse.json(hero);
}

export async function PUT(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await request.json();
  const data = pickHeroContentUpdate(body);

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Sin campos válidos para actualizar" }, { status: 400 });
  }

  const hero = await prisma.heroContent.upsert({
    where: { id: "hero" },
    update: data,
    create: { id: "hero", ...data },
  });

  return NextResponse.json(hero);
}
