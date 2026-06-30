"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { clearCheckoutDraft, useCheckout } from "@/context/CheckoutContext";
import { ProductPrice } from "@/components/ui/ProductPrice";
import { Button } from "@/components/ui/Button";
import { ARGENTINA_PROVINCES } from "@/lib/argentina-provinces";
import {
  PAYMENT_METHODS,
  getPaymentMethodLabel,
  getShippingMethodLabel,
} from "@/lib/payment-methods";
import { formatPriceARS } from "@/lib/format";
import type { CheckoutStep } from "@/lib/checkout-types";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-ep-red">{message}</p>;
}

function inputClass(hasError: boolean) {
  return `ep-input mt-1 w-full px-4 py-2.5 text-sm ${hasError ? "border-ep-red" : ""}`;
}

function StepNav({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <Button type="button" variant="outline" onClick={onBack}>
        Volver
      </Button>
      <Button type="button" onClick={onNext}>
        Continuar
      </Button>
    </div>
  );
}

export function CartReviewStep() {
  const { items, removeItem, updateQuantity } = useCart();
  const { goNext, errors } = useCheckout();

  return (
    <div>
      <h2 className="text-xl font-semibold text-ep-text">Resumen del carrito</h2>
      <p className="mt-1 text-sm text-ep-muted">
        Revisá los productos antes de continuar.
      </p>
      <FieldError message={errors.cart} />

      <ul className="mt-6 space-y-4">
        {items.map(({ product, quantity }) => (
          <li
            key={product.slug}
            className="theme-surface flex gap-4 rounded-xl border border-ep-border bg-ep-surface p-4"
          >
            {product.image && (
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-ep-border bg-ep-media">
                <Image src={product.image} alt={product.name} fill className="object-cover" sizes="80px" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <Link href={product.url} className="font-medium text-ep-text hover:text-ep-green">
                {product.name}
              </Link>
              <ProductPrice amount={product.price} className="mt-1 font-mono text-sm text-ep-green" />
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  className="h-8 w-8 rounded border border-ep-border text-sm hover:bg-ep-hover"
                  onClick={() => updateQuantity(product.slug, quantity - 1)}
                >
                  −
                </button>
                <span className="w-8 text-center text-sm">{quantity}</span>
                <button
                  type="button"
                  className="h-8 w-8 rounded border border-ep-border text-sm hover:bg-ep-hover"
                  onClick={() => updateQuantity(product.slug, quantity + 1)}
                >
                  +
                </button>
                <button
                  type="button"
                  className="ml-auto text-xs text-ep-red hover:underline"
                  onClick={() => removeItem(product.slug)}
                >
                  Eliminar
                </button>
              </div>
            </div>
            <ProductPrice
              amount={(product.price ?? 0) * quantity}
              className="shrink-0 font-mono font-semibold text-ep-green"
            />
          </li>
        ))}
      </ul>

      <div className="mt-8 flex justify-end">
        <Button type="button" onClick={() => goNext()}>
          Continuar
        </Button>
      </div>
    </div>
  );
}

export function CustomerStep() {
  const { customer, setCustomer, address, setAddress, goNext, goBack, errors } = useCheckout();

  return (
    <div>
      <h2 className="text-xl font-semibold text-ep-text">Datos y dirección</h2>
      <p className="mt-1 text-sm text-ep-muted">
        Información de contacto y envío para tu pedido.
      </p>

      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="name" className="text-sm text-ep-muted">
            Nombre y apellido *
          </label>
          <input
            id="name"
            value={customer.name}
            onChange={(e) => setCustomer({ name: e.target.value })}
            className={inputClass(!!errors.name)}
          />
          <FieldError message={errors.name} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="email" className="text-sm text-ep-muted">
              Email *
            </label>
            <input
              id="email"
              type="email"
              value={customer.email}
              onChange={(e) => setCustomer({ email: e.target.value })}
              className={inputClass(!!errors.email)}
            />
            <FieldError message={errors.email} />
          </div>
          <div>
            <label htmlFor="phone" className="text-sm text-ep-muted">
              Teléfono *
            </label>
            <input
              id="phone"
              type="tel"
              value={customer.phone}
              onChange={(e) => setCustomer({ phone: e.target.value })}
              className={inputClass(!!errors.phone)}
            />
            <FieldError message={errors.phone} />
          </div>
        </div>
        <div>
          <label htmlFor="dni" className="text-sm text-ep-muted">
            DNI (opcional)
          </label>
          <input
            id="dni"
            value={customer.dni}
            onChange={(e) => setCustomer({ dni: e.target.value })}
            className="ep-input mt-1 w-full px-4 py-2.5 text-sm"
          />
        </div>

        <div className="border-t border-ep-border pt-4">
          <h3 className="text-sm font-semibold text-ep-text">Dirección de envío</h3>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="address" className="text-sm text-ep-muted">
                Dirección *
              </label>
              <input
                id="address"
                value={address.address}
                onChange={(e) => setAddress({ address: e.target.value })}
                placeholder="Calle, número, piso, depto."
                className={inputClass(!!errors.address)}
              />
              <FieldError message={errors.address} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="city" className="text-sm text-ep-muted">
                  Ciudad *
                </label>
                <input
                  id="city"
                  value={address.city}
                  onChange={(e) => setAddress({ city: e.target.value })}
                  className={inputClass(!!errors.city)}
                />
                <FieldError message={errors.city} />
              </div>
              <div>
                <label htmlFor="postalCode" className="text-sm text-ep-muted">
                  Código postal *
                </label>
                <input
                  id="postalCode"
                  value={address.postalCode}
                  onChange={(e) => setAddress({ postalCode: e.target.value })}
                  className={inputClass(!!errors.postalCode)}
                />
                <FieldError message={errors.postalCode} />
              </div>
            </div>
            <div>
              <label htmlFor="province" className="text-sm text-ep-muted">
                Provincia *
              </label>
              <select
                id="province"
                value={address.province}
                onChange={(e) => setAddress({ province: e.target.value })}
                className={inputClass(!!errors.province)}
              >
                <option value="">Seleccioná provincia</option>
                {ARGENTINA_PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <FieldError message={errors.province} />
            </div>
            <div>
              <label htmlFor="notes" className="text-sm text-ep-muted">
                Notas (opcional)
              </label>
              <textarea
                id="notes"
                rows={2}
                value={address.notes}
                onChange={(e) => setAddress({ notes: e.target.value })}
                className="ep-input mt-1 w-full px-4 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <StepNav onBack={goBack} onNext={() => goNext()} />
    </div>
  );
}

export function ShippingStep() {
  const {
    address,
    setAddress,
    shippingMethod,
    setShippingMethod,
    shippingQuotes,
    goNext,
    goBack,
    errors,
  } = useCheckout();

  return (
    <div>
      <h2 className="text-xl font-semibold text-ep-text">Método de envío</h2>
      <p className="mt-1 text-sm text-ep-muted">
        Cotizá el envío según tu ubicación y elegí la opción que prefieras.
      </p>

      <div className="theme-surface mt-6 rounded-xl border border-ep-border bg-ep-surface p-4">
        <h3 className="text-sm font-medium text-ep-text">Simulador de envío</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="ship-cp" className="text-xs text-ep-muted">
              Código postal
            </label>
            <input
              id="ship-cp"
              value={address.postalCode}
              onChange={(e) => setAddress({ postalCode: e.target.value })}
              className="ep-input mt-1 w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ship-province" className="text-xs text-ep-muted">
              Provincia
            </label>
            <select
              id="ship-province"
              value={address.province}
              onChange={(e) => setAddress({ province: e.target.value })}
              className="ep-input mt-1 w-full px-3 py-2 text-sm"
            >
              <option value="">Seleccioná</option>
              {ARGENTINA_PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ship-city" className="text-xs text-ep-muted">
              Localidad
            </label>
            <input
              id="ship-city"
              value={address.city}
              onChange={(e) => setAddress({ city: e.target.value })}
              className="ep-input mt-1 w-full px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      <FieldError message={errors.shippingMethod} />

      <ul className="mt-6 space-y-3">
        {shippingQuotes.map((quote) => {
          const selected = shippingMethod === quote.method;
          return (
            <li key={quote.method}>
              <button
                type="button"
                onClick={() => setShippingMethod(quote.method)}
                className={`flex w-full items-start gap-4 rounded-xl border p-4 text-left transition-colors ${
                  selected
                    ? "border-ep-green bg-ep-green/5"
                    : "border-ep-border bg-ep-surface hover:border-ep-green/40"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    selected ? "border-ep-green bg-ep-green text-ep-on-green" : "border-ep-border"
                  }`}
                >
                  {selected && <span className="text-[10px]">✓</span>}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium text-ep-text">{quote.label}</p>
                    <p className="font-mono font-semibold text-ep-green">
                      {quote.cost === 0 ? "Gratis" : formatPriceARS(quote.cost)}
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-ep-muted">{quote.description}</p>
                  <p className="mt-1 text-xs text-ep-green">{quote.estimatedDays}</p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      <StepNav onBack={goBack} onNext={() => goNext()} />
    </div>
  );
}

export function PaymentStep() {
  const { paymentMethod, setPaymentMethod, goNext, goBack, errors } = useCheckout();

  return (
    <div>
      <h2 className="text-xl font-semibold text-ep-text">Método de pago</h2>
      <p className="mt-1 text-sm text-ep-muted">
        Elegí cómo querés pagar. Por ahora coordinamos el pago manualmente; Mercado Pago próximamente.
      </p>

      <FieldError message={errors.paymentMethod} />

      <ul className="mt-6 space-y-3">
        {PAYMENT_METHODS.map((method) => {
          const selected = paymentMethod === method.id;
          return (
            <li key={method.id}>
              <button
                type="button"
                onClick={() => setPaymentMethod(method.id)}
                className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-colors ${
                  selected
                    ? "border-ep-green bg-ep-green/5"
                    : "border-ep-border bg-ep-surface hover:border-ep-green/40"
                }`}
              >
                <span className="shrink-0">{method.icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-ep-text">{method.label}</p>
                  <p className="mt-0.5 text-sm text-ep-muted">{method.description}</p>
                </div>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    selected ? "border-ep-green bg-ep-green text-ep-on-green" : "border-ep-border"
                  }`}
                >
                  {selected && <span className="text-[10px]">✓</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <StepNav onBack={goBack} onNext={() => goNext()} />
    </div>
  );
}

export function ConfirmStep() {
  const { items, clearCart } = useCart();
  const {
    customer,
    address,
    shippingMethod,
    paymentMethod,
    shippingQuotes,
    totals,
    goBack,
  } = useCheckout();
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const router = useRouter();

  const shippingQuote = shippingQuotes.find((q) => q.method === shippingMethod);
  const subtotalAfterProductDiscount = totals.subtotal - totals.discount;

  const applyCoupon = async () => {
    setCouponError("");
    setCouponLoading(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponCode,
          subtotal: subtotalAfterProductDiscount,
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        setCouponDiscount(0);
        setCouponError(data.error ?? "Cupón inválido");
        return;
      }
      setCouponDiscount(data.discountAmount);
    } catch {
      setCouponError("No se pudo validar el cupón");
    } finally {
      setCouponLoading(false);
    }
  };

  const onConfirm = async () => {
    if (!shippingMethod || !paymentMethod) return;
    setSubmitting(true);
    setSubmitError("");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { ...customer, ...address },
          items: items.map(({ product, quantity }) => ({
            slug: product.slug,
            quantity,
          })),
          shippingMethod,
          paymentMethod,
          couponCode: couponCode.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al crear el pedido");

      clearCheckoutDraft();
      clearCart();

      if (data.payment?.instructions?.length || data.payment?.message) {
        sessionStorage.setItem("ep-last-payment", JSON.stringify(data.payment));
      }

      if (data.payment?.paymentUrl) {
        window.location.href = data.payment.paymentUrl;
        return;
      }

      router.push(
        `/checkout/confirmacion/?order=${encodeURIComponent(data.order.orderNumber)}`,
      );
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "No se pudo procesar el pedido");
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold text-ep-text">Confirmá tu pedido</h2>
      <p className="mt-1 text-sm text-ep-muted">
        Revisá todos los datos antes de finalizar la compra.
      </p>

      <div className="mt-6 space-y-4">
        <section className="theme-surface rounded-xl border border-ep-border p-4">
          <h3 className="text-sm font-semibold text-ep-text">Productos</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {items.map(({ product, quantity }) => (
              <li key={product.slug} className="flex justify-between gap-4">
                <span className="text-ep-muted">
                  {product.name} × {quantity}
                </span>
                <span className="shrink-0 font-mono text-ep-text">
                  {formatPriceARS((product.price ?? 0) * quantity)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="theme-surface rounded-xl border border-ep-border p-4">
          <h3 className="text-sm font-semibold text-ep-text">Cliente</h3>
          <p className="mt-2 text-sm text-ep-muted">{customer.name}</p>
          <p className="text-sm text-ep-muted">
            {customer.email} · {customer.phone}
          </p>
          {customer.dni && <p className="text-sm text-ep-muted">DNI: {customer.dni}</p>}
        </section>

        <section className="theme-surface rounded-xl border border-ep-border p-4">
          <h3 className="text-sm font-semibold text-ep-text">Envío</h3>
          <p className="mt-2 text-sm text-ep-muted">
            {getShippingMethodLabel(shippingMethod ?? "")}
            {shippingQuote && ` · ${shippingQuote.estimatedDays}`}
          </p>
          {shippingMethod !== "pickup" && (
            <p className="text-sm text-ep-muted">
              {address.address}, {address.city}, {address.province} (CP {address.postalCode})
            </p>
          )}
          {shippingMethod === "pickup" && (
            <p className="text-sm text-ep-muted">Retiro en Costa Rica 5509, Palermo, CABA</p>
          )}
        </section>

        <section className="theme-surface rounded-xl border border-ep-border p-4">
          <h3 className="text-sm font-semibold text-ep-text">Pago</h3>
          <p className="mt-2 text-sm text-ep-muted">
            {getPaymentMethodLabel(paymentMethod ?? "mercado_pago")}
          </p>
        </section>

        <section className="theme-surface rounded-xl border border-ep-green/30 bg-ep-green/5 p-4">
          <div className="flex justify-between text-sm">
            <span className="text-ep-muted">Subtotal</span>
            <span className="font-mono">{formatPriceARS(totals.subtotal)}</span>
          </div>
          {totals.discount > 0 && (
            <div className="mt-1 flex justify-between text-sm text-ep-green">
              <span>Descuentos producto</span>
              <span className="font-mono">−{formatPriceARS(totals.discount)}</span>
            </div>
          )}
          {couponDiscount > 0 && (
            <div className="mt-1 flex justify-between text-sm text-ep-green">
              <span>Cupón</span>
              <span className="font-mono">−{formatPriceARS(couponDiscount)}</span>
            </div>
          )}
          <div className="mt-1 flex justify-between text-sm">
            <span className="text-ep-muted">Envío</span>
            <span className="font-mono">
              {totals.shippingCost === 0 ? "Gratis" : formatPriceARS(totals.shippingCost)}
            </span>
          </div>
          <div className="mt-3 flex justify-between border-t border-ep-border pt-3 font-semibold">
            <span>Total final</span>
            <span className="font-mono text-lg text-ep-green">
              {formatPriceARS(Math.max(0, totals.total - couponDiscount))}
            </span>
          </div>
        </section>

        <section className="theme-surface rounded-xl border border-ep-border p-4">
          <h3 className="text-sm font-semibold text-ep-text">Cupón de descuento</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Código"
              className="ep-input min-w-0 flex-1 px-3 py-2 text-sm uppercase"
            />
            <Button type="button" variant="outline" onClick={applyCoupon} disabled={couponLoading}>
              {couponLoading ? "Validando..." : "Aplicar"}
            </Button>
          </div>
          <FieldError message={couponError} />
        </section>
      </div>

      {submitError && (
        <p className="mt-4 rounded-lg border border-ep-red/30 bg-ep-red/10 px-4 py-3 text-sm text-ep-red">
          {submitError}
        </p>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={goBack} disabled={submitting}>
          Volver
        </Button>
        <Button type="button" onClick={onConfirm} disabled={submitting}>
          {submitting ? "Procesando pedido..." : "Confirmar y enviar pedido"}
        </Button>
      </div>
    </div>
  );
}

const STEP_COMPONENTS: Record<CheckoutStep, () => React.JSX.Element> = {
  cart: CartReviewStep,
  customer: CustomerStep,
  shipping: ShippingStep,
  payment: PaymentStep,
  confirm: ConfirmStep,
};

export function CheckoutStepContent() {
  const { step } = useCheckout();
  const Step = STEP_COMPONENTS[step];
  return <Step />;
}
