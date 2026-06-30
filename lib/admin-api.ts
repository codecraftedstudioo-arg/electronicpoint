import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { adminCan } from "@/lib/admin-rbac";
import type { AdminPermission } from "@/lib/admin-rbac";

export async function requireAdmin() {
  const user = await getSessionUser();
  if (!user) {
    return { user: null, error: NextResponse.json({ error: "No autorizado" }, { status: 401 }) };
  }
  return { user, error: null };
}

export async function requireAdminPermission(permission: AdminPermission) {
  const { user, error } = await requireAdmin();
  if (error || !user) return { user: null, error };

  if (!adminCan(user.role, permission)) {
    return {
      user: null,
      error: NextResponse.json({ error: "Permiso denegado" }, { status: 403 }),
    };
  }

  return { user, error: null };
}
