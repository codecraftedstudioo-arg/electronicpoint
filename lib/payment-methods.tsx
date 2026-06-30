import type { PaymentMethodId } from "@/lib/checkout-types";
import type { ReactNode } from "react";

export type PaymentMethodDef = {
  id: PaymentMethodId;
  label: string;
  description: string;
  icon: ReactNode;
};

function MercadoPagoIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-8 w-8" aria-hidden>
      <rect width="48" height="48" rx="10" fill="#00BCFF" />
      <path
        d="M14 28c0-4 3-7 10-7s10 3 10 7"
        stroke="#fff"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="18" cy="20" r="2.5" fill="#fff" />
      <circle cx="30" cy="20" r="2.5" fill="#fff" />
    </svg>
  );
}

function CardIcon({ type }: { type: "credit" | "debit" }) {
  return (
    <svg viewBox="0 0 48 48" className="h-8 w-8" aria-hidden>
      <rect width="48" height="48" rx="10" fill={type === "credit" ? "#6366F1" : "#0EA5E9"} />
      <rect x="10" y="16" width="28" height="18" rx="3" fill="#fff" opacity="0.95" />
      <rect x="10" y="21" width="28" height="4" fill={type === "credit" ? "#6366F1" : "#0EA5E9"} />
      <rect x="14" y="28" width="10" height="2" rx="1" fill="#94A3B8" />
    </svg>
  );
}

function TransferIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-8 w-8" aria-hidden>
      <rect width="48" height="48" rx="10" fill="#10B981" />
      <path
        d="M16 20h16M28 16l4 4-4 4M32 28H16M20 24l-4 4 4 4"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

function CashIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-8 w-8" aria-hidden>
      <rect width="48" height="48" rx="10" fill="#F59E0B" />
      <rect x="12" y="17" width="24" height="14" rx="2" fill="#fff" opacity="0.95" />
      <circle cx="24" cy="24" r="4" fill="#F59E0B" />
    </svg>
  );
}

export const PAYMENT_METHODS: PaymentMethodDef[] = [
  {
    id: "mercado_pago",
    label: "Mercado Pago",
    description: "Pagá con tu cuenta MP, QR o link de pago. Integración próximamente.",
    icon: <MercadoPagoIcon />,
  },
  {
    id: "credit_card",
    label: "Tarjeta de crédito",
    description: "3 y 6 cuotas sin interés. Coordinación manual al confirmar el pedido.",
    icon: <CardIcon type="credit" />,
  },
  {
    id: "debit_card",
    label: "Tarjeta de débito",
    description: "Pago con débito en el local o por transferencia coordinada.",
    icon: <CardIcon type="debit" />,
  },
  {
    id: "bank_transfer",
    label: "Transferencia bancaria",
    description: "Te enviamos los datos bancarios por email para completar el pago.",
    icon: <TransferIcon />,
  },
  {
    id: "cash",
    label: "Efectivo",
    description: "Pagá en efectivo al retirar en el local. Sin recargo.",
    icon: <CashIcon />,
  },
];

export function getPaymentMethodLabel(id: string): string {
  return PAYMENT_METHODS.find((m) => m.id === id)?.label ?? id;
}

export function getShippingMethodLabel(id: string): string {
  const labels: Record<string, string> = {
    pickup: "Retiro en el local",
    standard: "Envío estándar",
    express: "Envío express",
  };
  return labels[id] ?? id;
}
