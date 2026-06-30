"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { CheckoutProvider } from "@/context/CheckoutContext";
import { CheckoutProgress } from "@/components/checkout/CheckoutProgress";
import { CheckoutStepContent } from "@/components/checkout/CheckoutSteps";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { Button } from "@/components/ui/Button";

function CheckoutEmpty() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-ep-text">Tu carrito está vacío</h1>
      <p className="mt-3 text-ep-muted">
        Agregá productos antes de finalizar la compra.
      </p>
      <Button href="/iphone-usados/ver-todos1/" className="mt-8">
        Ver productos
      </Button>
    </div>
  );
}

function CheckoutWizardInner() {
  const { items } = useCart();

  if (items.length === 0) {
    return <CheckoutEmpty />;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-2 flex items-center gap-2 text-sm text-ep-muted">
        <Link href="/" className="hover:text-ep-green">
          Inicio
        </Link>
        <span>/</span>
        <span className="text-ep-text">Checkout</span>
      </div>

      <h1 className="text-3xl font-bold text-ep-text">Finalizar compra</h1>
      <p className="mt-2 text-ep-muted">
        Completá los pasos para confirmar tu pedido de forma segura.
      </p>

      <CheckoutProgress />

      <div className="grid gap-10 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <CheckoutStepContent />
        </div>
        <div className="lg:col-span-2">
          <OrderSummary />
        </div>
      </div>
    </div>
  );
}

export function CheckoutWizard() {
  return (
    <CheckoutProvider>
      <CheckoutWizardInner />
    </CheckoutProvider>
  );
}
