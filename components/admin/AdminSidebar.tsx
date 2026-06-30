"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const links = [
  { href: "/admin", label: "Dashboard", icon: "◉" },
  { href: "/admin/products", label: "Productos", icon: "▣" },
  { href: "/admin/categories", label: "Categorías", icon: "☰" },
  { href: "/admin/orders", label: "Pedidos", icon: "◎" },
  { href: "/admin/inquiries", label: "Consultas", icon: "✉" },
  { href: "/admin/hero", label: "Hero & Banners", icon: "◇" },
  { href: "/admin/settings", label: "Configuración", icon: "⚙" },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-ep-border bg-ep-section">
      <div className="border-b border-ep-border px-5 py-5">
        <p className="text-xs uppercase tracking-wider text-ep-green">Admin</p>
        <p className="text-lg font-bold text-ep-text">Electronic Point</p>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {links.map((link) => {
          const active =
            link.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                active
                  ? "bg-ep-green/15 font-medium text-ep-green"
                  : "text-ep-muted hover:bg-ep-hover hover:text-ep-text"
              }`}
            >
              <span>{link.icon}</span>
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-ep-border p-3">
        <Link
          href="/"
          target="_blank"
          className="block rounded-lg px-3 py-2.5 text-sm text-ep-muted hover:bg-ep-hover hover:text-ep-text"
        >
          Ver tienda →
        </Link>
        <button
          type="button"
          onClick={logout}
          className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-ep-red hover:bg-ep-hover"
        >
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
