import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, requireAdminPermission } from "@/lib/admin-api";
import { pickSiteSettingsUpdate } from "@/lib/admin-payloads";
import { revalidateSiteContentCache } from "@/lib/cache";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const settings = await prisma.siteSettings.findUnique({
    where: { id: "default" },
  });

  return NextResponse.json(settings);
}

export async function PUT(request: Request) {
  const { error } = await requireAdminPermission("settings:write");
  if (error) return error;

  const body = await request.json();
  const data = pickSiteSettingsUpdate(body);

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Sin campos válidos para actualizar" }, { status: 400 });
  }

  const settings = await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: data,
    create: { id: "default", ...data },
  });

  await revalidateSiteContentCache();
  return NextResponse.json(settings);
}
