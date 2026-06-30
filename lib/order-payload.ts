import { z } from "zod";

const paymentMethods = [
  "mercado_pago",
  "credit_card",
  "debit_card",
  "bank_transfer",
  "cash",
] as const;

const shippingMethods = ["pickup", "standard", "express"] as const;

export const createOrderSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2, "Nombre requerido").max(120),
    email: z.string().trim().email("Email inválido").max(254),
    phone: z.string().trim().min(6, "Teléfono requerido").max(40),
    dni: z.string().trim().max(20).optional(),
    address: z.string().trim().min(3, "Dirección requerida").max(200),
    city: z.string().trim().min(2, "Ciudad requerida").max(80),
    province: z.string().trim().min(2, "Provincia requerida").max(80),
    postalCode: z.string().trim().min(3, "Código postal requerido").max(12),
    notes: z.string().trim().max(500).optional(),
  }),
  items: z
    .array(
      z.object({
        slug: z.string().trim().min(1).max(200),
        quantity: z.number().int().min(1).max(99),
      }),
    )
    .min(1, "El carrito está vacío")
    .max(50),
  shippingMethod: z.enum(shippingMethods),
  paymentMethod: z.enum(paymentMethods),
  couponCode: z.string().trim().max(40).optional(),
});

export type CreateOrderPayload = z.infer<typeof createOrderSchema>;

export function parseCreateOrderPayload(body: unknown) {
  return createOrderSchema.safeParse(body);
}
