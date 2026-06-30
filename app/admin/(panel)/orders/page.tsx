"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AdminCard, AdminInput, AdminPageHeader } from "@/components/admin/AdminUI";
import { formatPriceARS } from "@/lib/format";
import { getOrderStatusLabel } from "@/lib/order-status-labels";
import {
  getPaymentMethodLabel,
  getShippingMethodLabel,
} from "@/lib/payment-methods";

type Order = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  subtotal: number;
  total: number;
  shippingMethod: string;
  paymentMethod: string;
  status: string;
  createdAt: string;
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [q, setQ] = useState("");

  const load = (search = "") => {
    const url = search
      ? `/api/admin/orders?q=${encodeURIComponent(search)}`
      : "/api/admin/orders";
    fetch(url)
      .then((r) => r.json())
      .then(setOrders);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <AdminPageHeader title="Pedidos" description="Gestioná los pedidos de clientes" />

      <div className="mb-6 flex gap-2">
        <AdminInput
          label="Buscar por cliente"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="max-w-md flex-1"
        />
        <button
          type="button"
          onClick={() => load(q)}
          className="mt-6 rounded-lg bg-ep-green px-4 py-2 text-sm font-semibold text-ep-on-green"
        >
          Buscar
        </button>
      </div>

      <AdminCard className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-ep-border text-ep-muted">
              <th className="p-4">Pedido</th>
              <th className="p-4">Cliente</th>
              <th className="p-4">Total</th>
              <th className="p-4">Envío</th>
              <th className="p-4">Pago</th>
              <th className="p-4">Estado</th>
              <th className="p-4">Fecha</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-ep-border/50">
                <td className="p-4">
                  <Link href={`/admin/orders/${o.id}`} className="text-ep-green hover:underline">
                    {o.orderNumber}
                  </Link>
                </td>
                <td className="p-4">
                  <p>{o.customerName}</p>
                  <p className="text-xs text-ep-muted">{o.customerEmail}</p>
                </td>
                <td className="p-4 font-mono">{formatPriceARS(o.total || o.subtotal)}</td>
                <td className="p-4 text-xs">{getShippingMethodLabel(o.shippingMethod)}</td>
                <td className="p-4 text-xs">{getPaymentMethodLabel(o.paymentMethod)}</td>
                <td className="p-4">{getOrderStatusLabel(o.status)}</td>
                <td className="p-4 text-ep-muted">
                  {new Date(o.createdAt).toLocaleDateString("es-AR")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminCard>
    </div>
  );
}
