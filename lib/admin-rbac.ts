import type { AdminRole } from "@prisma/client";

export type AdminPermission =
  | "products:write"
  | "orders:write"
  | "settings:write"
  | "content:write"
  | "users:write";

const ROLE_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
  SUPER: [
    "products:write",
    "orders:write",
    "settings:write",
    "content:write",
    "users:write",
  ],
  EDITOR: ["products:write", "orders:write", "content:write"],
  VIEWER: [],
};

export function getAdminPermissions(role: AdminRole): AdminPermission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export function adminCan(role: AdminRole, permission: AdminPermission): boolean {
  return getAdminPermissions(role).includes(permission);
}

export function assertAdminPermission(role: AdminRole, permission: AdminPermission) {
  if (!adminCan(role, permission)) {
    throw new Error("No tenés permisos para esta acción");
  }
}
