"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatPriceARS } from "@/lib/format";
import {
  getPaymentMethodLabel,
  getShippingMethodLabel,
} from "@/lib/payment-methods";
import { Button } from "@/components/ui/Button";

type OrderConfirmation = {
  orderNumber: string;
  total: number;
  subtotal: number;
  shippingCost: number;
  discount: number;
  couponDiscount: number;
  customer: { name: string; email: string };
  shippingMethod: string;
  paymentMethod: string;
  items: { name: string; quantity: number; price: number }[];
  payment?: {
    message?: string;
    instructions?: string[];
  };
};

function ConfirmacionContent() {
  const searchParams = useSearchParams();
  const orderParam = searchParams.get("order");
  const [order, setOrder] = useState<OrderConfirmation | null>(null);
  const [loading, setLoading] = useState(Boolean(orderParam));
  const [paymentInfo, setPaymentInfo] = useState<{
    message?: string;
    instructions?: string[];
  } | null>(null);

  useEffect(() => {
    if (!orderParam) {
      try {
        const raw = sessionStorage.getItem("ep-last-order");
        if (raw) setOrder(JSON.parse(raw));
      } catch {
        /* ignore */
      }
      return;
    }

    setLoading(true);
    fetch(`/api/orders/${encodeURIComponent(orderParam)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.order) setOrder(data.order);
      })
      .finally(() => setLoading(false));

    try {
      const raw = sessionStorage.getItem("ep-last-payment");
      if (raw) setPaymentInfo(JSON.parse(raw));
      sessionStorage.removeItem("ep-last-payment");
    } catch {
      /* ignore */
    }
  }, [orderParam]);

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center text-ep-muted">
        Cargando confirmación...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:py-20">
      <div className="text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-ep-green/20 text-3xl text-ep-green">
          ✓
        </div>
        <h1 className="mt-6 text-3xl font-bold text-ep-text">¡Pedido realizado!</h1>
        {order ? (
          <>
            <p className="mt-3 text-ep-muted">
              Gracias, {order.customer.name}. Tu compra fue registrada correctamente.
            </p>
            <p className="mt-4 font-mono text-xl text-ep-green">{order.orderNumber}</p>
            <p className="mt-1 text-sm text-ep-muted">Número de pedido</p>
          </>
        ) : (
          <p className="mt-3 text-ep-muted">Tu pedido fue registrado correctamente.</p>
        )}
      </div>

      {order && (
        <div className="theme-surface mt-10 space-y-4 rounded-2xl border border-ep-border bg-ep-surface p-6 shadow-ep-card">
          <div className="flex justify-between border-b border-ep-border pb-4">
            <span className="text-ep-muted">Total</span>
            <span className="font-mono text-xl font-bold text-ep-green">
              {formatPriceARS(order.total)}
            </span>
          </div>

          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wider text-ep-muted">Envío</p>
              <p className="mt-1 text-ep-text">{getShippingMethodLabel(order.shippingMethod)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-ep-muted">Pago</p>
              <p className="mt-1 text-ep-text">{getPaymentMethodLabel(order.paymentMethod)}</p>
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wider text-ep-muted">Productos</p>
            <ul className="mt-2 space-y-1 text-sm">
              {order.items.map((item, i) => (
                <li key={i} className="flex justify-between gap-4 text-ep-muted">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-mono text-ep-text">
                    {formatPriceARS(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {(paymentInfo?.instructions?.length ?? 0) > 0 && (
            <div className="rounded-lg border border-ep-border bg-ep-section p-4 text-sm">
              <p className="font-medium text-ep-text">{paymentInfo?.message}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-ep-muted">
                {paymentInfo?.instructions?.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="border-t border-ep-border pt-4 text-sm text-ep-muted">
            Te enviaremos novedades a{" "}
            <span className="text-ep-text">{order.customer.email}</span>. Guardá tu número de
            pedido para consultas.
          </p>
        </div>
      )}

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Button href="/">Volver a la tienda</Button>
        <Button href="/iphone-usados/ver-todos1/" variant="outline">
          Seguir comprando
        </Button>
      </div>

      <p className="mt-8 text-center text-xs text-ep-muted">
        ¿Consultas?{" "}
        <Link href="/contacto/" className="text-ep-green hover:underline">
          Contactanos
        </Link>
      </p>
    </div>
  );
}

export default function ConfirmacionPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-20 text-center text-ep-muted">
          Cargando...
        </div>
      }
    >
      <ConfirmacionContent />
    </Suspense>
  );
}
