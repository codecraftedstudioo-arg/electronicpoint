"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { ProductPrice } from "@/components/ui/ProductPrice";
import { Button } from "@/components/ui/Button";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    removeItem,
    updateQuantity,
    subtotalLabel,
    itemCount,
  } = useCart();

  if (!isOpen) return null;

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 z-[60] bg-ep-overlay backdrop-blur-sm"
        onClick={closeCart}
        aria-label="Cerrar carrito"
      />
      <aside className="theme-surface fixed right-0 top-0 z-[70] flex h-full w-full max-w-md flex-col border-l border-ep-border bg-ep-bg shadow-ep-card">
        <div className="flex items-center justify-between border-b border-ep-border px-5 py-4">
          <h2 className="text-lg font-semibold text-ep-text">
            Carrito ({itemCount})
          </h2>
          <button
            type="button"
            onClick={closeCart}
            className="rounded-lg p-2 text-ep-muted transition-colors hover:bg-ep-hover hover:text-ep-text"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-ep-section px-5 py-4">
          {items.length === 0 ? (
            <p className="py-12 text-center text-sm text-ep-muted">
              El carrito de compras está vacío.
            </p>
          ) : (
            <ul className="space-y-4">
              {items.map(({ product, quantity }) => (
                <li
                  key={product.slug}
                  className="theme-surface flex gap-3 rounded-xl border border-ep-border bg-ep-surface p-3 shadow-ep-card"
                >
                  {product.image && (
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-ep-border bg-ep-media">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <Link
                      href={product.url}
                      className="line-clamp-2 text-sm font-medium text-ep-text hover:text-ep-green"
                      onClick={closeCart}
                    >
                      {product.name}
                    </Link>
                    <ProductPrice
                      amount={product.price}
                      className="mt-1 font-mono text-sm text-ep-green"
                    />
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        className="h-7 w-7 rounded border border-ep-border bg-ep-surface text-sm text-ep-text transition-colors hover:bg-ep-hover"
                        onClick={() => updateQuantity(product.slug, quantity - 1)}
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-sm text-ep-text">{quantity}</span>
                      <button
                        type="button"
                        className="h-7 w-7 rounded border border-ep-border bg-ep-surface text-sm text-ep-text transition-colors hover:bg-ep-hover"
                        onClick={() => updateQuantity(product.slug, quantity + 1)}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="ml-auto text-xs text-ep-red"
                        onClick={() => removeItem(product.slug)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-ep-border bg-ep-bg p-5">
          <div className="flex justify-between text-sm">
            <span className="text-ep-muted">Subtotal</span>
            <span className="font-mono font-semibold text-ep-green">
              {subtotalLabel}
            </span>
          </div>
          <p className="mt-2 text-xs text-ep-muted">
            Envío gratis con compra mayor a $120.000
          </p>
          <Button
            className="mt-4 w-full"
            disabled={items.length === 0}
            href="/checkout/"
            onClick={closeCart}
          >
            Finalizar compra
          </Button>
        </div>
      </aside>
    </>
  );
}
