"use client";

import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { useCheckout } from "@/context/CheckoutContext";
import { ProductPrice } from "@/components/ui/ProductPrice";
import { formatPriceARS } from "@/lib/format";

export function OrderSummary({ compact = false }: { compact?: boolean }) {
  const { items } = useCart();
  const { totals, shippingMethod, shippingQuotes } = useCheckout();

  const shippingLabel =
    shippingMethod === "pickup"
      ? "Retiro en local"
      : shippingMethod
        ? shippingQuotes.find((q) => q.method === shippingMethod)?.label
        : null;

  return (
    <aside
      className={`theme-surface rounded-2xl border border-ep-border bg-ep-surface shadow-ep-card ${
        compact ? "p-4" : "sticky top-24 p-6"
      }`}
    >
      <h2 className="font-semibold text-ep-text">Resumen del pedido</h2>
      <p className="mt-1 text-xs text-ep-muted">
        {totals.itemCount} {totals.itemCount === 1 ? "producto" : "productos"}
      </p>

      {!compact && (
        <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto">
          {items.map(({ product, quantity }) => (
            <li key={product.slug} className="flex gap-3 text-sm">
              {product.image && (
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-ep-border bg-ep-media">
                  <Image
                    src={product.image}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="48px"
                  />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-ep-text">{product.name}</p>
                <p className="text-ep-muted">× {quantity}</p>
              </div>
              <ProductPrice
                amount={(product.price ?? 0) * quantity}
                className="shrink-0 font-mono text-sm text-ep-green"
              />
            </li>
          ))}
        </ul>
      )}

      <dl className={`space-y-2 text-sm ${compact ? "mt-3" : "mt-6 border-t border-ep-border pt-4"}`}>
        <div className="flex justify-between">
          <dt className="text-ep-muted">Subtotal</dt>
          <dd className="font-mono text-ep-text">{formatPriceARS(totals.subtotal)}</dd>
        </div>
        {totals.discount > 0 && (
          <div className="flex justify-between text-ep-green">
            <dt>Descuentos</dt>
            <dd className="font-mono">−{formatPriceARS(totals.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-ep-muted">
            Envío{shippingLabel ? ` · ${shippingLabel}` : ""}
          </dt>
          <dd className="font-mono text-ep-text">
            {shippingMethod
              ? totals.shippingCost === 0
                ? "Gratis"
                : formatPriceARS(totals.shippingCost)
              : "—"}
          </dd>
        </div>
        <div className="flex justify-between border-t border-ep-border pt-3 text-base font-semibold">
          <dt className="text-ep-text">Total</dt>
          <dd className="font-mono text-lg text-ep-green">{formatPriceARS(totals.total)}</dd>
        </div>
      </dl>

      {!compact && (
        <p className="mt-3 text-xs text-ep-muted">
          3 y 6 cuotas sin interés · Envío gratis mayor a $120.000
        </p>
      )}
    </aside>
  );
}
