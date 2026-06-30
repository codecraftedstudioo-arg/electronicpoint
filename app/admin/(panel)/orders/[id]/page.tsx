"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { AdminCard, AdminPageHeader, AdminSelect } from "@/components/admin/AdminUI";
import { formatPriceARS } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";
import { getOrderStatusLabel, ORDER_STATUS_OPTIONS } from "@/lib/order-status-labels";
import {
  getPaymentMethodLabel,
  getShippingMethodLabel,
} from "@/lib/payment-methods";

export default function AdminOrderDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [order, setOrder] = useState<{
    id: string;
    orderNumber: string;
    status: OrderStatus;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    customerDni: string;
    customerAddress: string;
    city: string;
    province: string;
    postalCode: string;
    notes: string;
    subtotal: number;
    discount: number;
    shippingCost: number;
    total: number;
    shippingMethod: string;
    paymentMethod: string;
    items: { productName: string; quantity: number; price: number }[];
    createdAt: string;
  } | null>(null);

  useEffect(() => {
    fetch(`/api/admin/orders/${id}`)
      .then((r) => r.json())
      .then(setOrder);
  }, [id]);

  const updateStatus = async (status: OrderStatus) => {
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    setOrder(data);
  };

  if (!order) return <p className="text-ep-muted">Cargando...</p>;

  return (
    <div>
      <AdminPageHeader
        title={`Pedido ${order.orderNumber}`}
        actions={
          <Link href="/admin/orders" className="text-sm text-ep-green hover:underline">
            ← Volver
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <AdminCard className="space-y-3">
          <h2 className="font-semibold">Cliente</h2>
          <p>{order.customerName}</p>
          <p className="text-sm text-ep-muted">{order.customerEmail}</p>
          <p className="text-sm">{order.customerPhone}</p>
          {order.customerDni && <p className="text-sm text-ep-muted">DNI: {order.customerDni}</p>}
          {order.shippingMethod !== "pickup" && (
            <>
              <p className="text-sm">{order.customerAddress}</p>
              <p className="text-sm text-ep-muted">
                {order.city}, {order.province} · CP {order.postalCode}
              </p>
            </>
          )}
          {order.notes && (
            <p className="text-sm text-ep-muted">Observaciones: {order.notes}</p>
          )}
        </AdminCard>

        <AdminCard className="space-y-4">
          <AdminSelect
            label="Estado"
            value={order.status}
            onChange={(e) => updateStatus(e.target.value as OrderStatus)}
          >
            {ORDER_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {getOrderStatusLabel(s)}
              </option>
            ))}
          </AdminSelect>

          <div className="space-y-1 text-sm">
            <p>
              <span className="text-ep-muted">Envío: </span>
              {getShippingMethodLabel(order.shippingMethod)}
              {order.shippingCost > 0 && ` · ${formatPriceARS(order.shippingCost)}`}
            </p>
            <p>
              <span className="text-ep-muted">Pago: </span>
              {getPaymentMethodLabel(order.paymentMethod)}
            </p>
          </div>

          <dl className="space-y-1 border-t border-ep-border pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-ep-muted">Subtotal</dt>
              <dd className="font-mono">{formatPriceARS(order.subtotal)}</dd>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-ep-green">
                <dt>Descuentos</dt>
                <dd className="font-mono">−{formatPriceARS(order.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-ep-muted">Envío</dt>
              <dd className="font-mono">
                {order.shippingCost === 0 ? "Gratis" : formatPriceARS(order.shippingCost)}
              </dd>
            </div>
            <div className="flex justify-between pt-2 text-lg font-bold">
              <dt>Total</dt>
              <dd className="font-mono text-ep-green">
                {formatPriceARS(order.total || order.subtotal)}
              </dd>
            </div>
          </dl>
        </AdminCard>
      </div>

      <AdminCard className="mt-6">
        <h2 className="mb-4 font-semibold">Productos</h2>
        <ul className="space-y-2">
          {order.items.map((item, i) => (
            <li key={i} className="flex justify-between text-sm">
              <span>
                {item.productName} × {item.quantity}
              </span>
              <span className="font-mono">{formatPriceARS(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
      </AdminCard>
    </div>
  );
}
