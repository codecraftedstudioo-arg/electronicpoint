import type { CartItem } from "@/lib/types";

export type CheckoutStep =
  | "cart"
  | "customer"
  | "shipping"
  | "payment"
  | "confirm";

export const CHECKOUT_STEPS: { id: CheckoutStep; label: string }[] = [
  { id: "cart", label: "Carrito" },
  { id: "customer", label: "Datos" },
  { id: "shipping", label: "Envío" },
  { id: "payment", label: "Pago" },
  { id: "confirm", label: "Confirmar" },
];

export type ShippingMethodId = "pickup" | "standard" | "express";

export type PaymentMethodId =
  | "mercado_pago"
  | "credit_card"
  | "debit_card"
  | "bank_transfer"
  | "cash";

export type CustomerForm = {
  name: string;
  email: string;
  phone: string;
  dni: string;
};

export type AddressForm = {
  address: string;
  city: string;
  province: string;
  postalCode: string;
  notes: string;
};

export type ShippingQuote = {
  method: ShippingMethodId;
  cost: number;
  estimatedDays: string;
  label: string;
  description: string;
};

export type OrderTotals = {
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  itemCount: number;
};

export type CheckoutState = {
  customer: CustomerForm;
  address: AddressForm;
  shippingMethod: ShippingMethodId | null;
  paymentMethod: PaymentMethodId | null;
};

export type CreateOrderPayload = {
  customer: CustomerForm & AddressForm;
  items: { slug: string; quantity: number }[];
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
};

export type CreateOrderInput = {
  customer: CustomerForm & AddressForm;
  items: CartItem[];
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
};
