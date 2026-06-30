"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AdminCard, AdminPageHeader } from "@/components/admin/AdminUI";
import { formatPriceARS } from "@/lib/format";
import { getOrderStatusLabel } from "@/lib/order-status-labels";

type Stats = {
  products: number;
  orders: number;
  categories: number;
  pendingOrders: number;
  revenue: number;
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentOrders, setRecentOrders] = useState<
    { id: string; orderNumber: string; customerName: string; subtotal: number; total: number; status: string }[]
  >([]);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((r) => r.json())
      .then((data) => {
        setStats(data.stats);
        setRecentOrders(data.recentOrders);
      });
  }, []);

  return (
    <div>
      <AdminPageHeader
        title="Dashboard"
        description="Resumen general de la tienda"
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Productos", value: stats?.products },
          { label: "Pedidos", value: stats?.orders },
          { label: "Pendientes", value: stats?.pendingOrders },
          { label: "Ingresos", value: stats ? formatPriceARS(stats.revenue) : "—" },
        ].map((s) => (
          <AdminCard key={s.label}>
            <p className="text-sm text-ep-muted">{s.label}</p>
            <p className="mt-2 text-2xl font-bold text-ep-text">{s.value ?? "—"}</p>
          </AdminCard>
        ))}
      </div>

      <AdminCard className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-ep-text">Pedidos recientes</h2>
          <Link href="/admin/orders" className="text-sm text-ep-green hover:underline">
            Ver todos
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ep-border text-ep-muted">
                <th className="pb-2 pr-4">Pedido</th>
                <th className="pb-2 pr-4">Cliente</th>
                <th className="pb-2 pr-4">Total</th>
                <th className="pb-2">Estado</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr key={o.id} className="border-b border-ep-border/50">
                  <td className="py-3 pr-4">
                    <Link href={`/admin/orders/${o.id}`} className="text-ep-green hover:underline">
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td className="py-3 pr-4">{o.customerName}</td>
                  <td className="py-3 pr-4 font-mono">{formatPriceARS(o.total || o.subtotal)}</td>
                  <td className="py-3">{getOrderStatusLabel(o.status)}</td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-ep-muted">
                    Sin pedidos aún
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </AdminCard>
    </div>
  );
}
