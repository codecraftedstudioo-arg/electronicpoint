import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-api";
import { pickBannerCreate } from "@/lib/admin-payloads";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const banners = await prisma.banner.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json(banners);
}

export async function POST(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await request.json();
  const maxOrder = await prisma.banner.aggregate({ _max: { sortOrder: true } });

  try {
    const data = pickBannerCreate(body, (maxOrder._max.sortOrder ?? 0) + 1);
    const banner = await prisma.banner.create({ data });
    return NextResponse.json(banner, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Datos inválidos";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
