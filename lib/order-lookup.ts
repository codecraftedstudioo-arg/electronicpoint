import { prisma } from "@/lib/db";
import type { Order, OrderItem } from "@prisma/client";

export type PublicOrderSummary = {
  orderNumber: string;
  total: number;
  subtotal: number;
  shippingCost: number;
  discount: number;
  couponDiscount: number;
  customer: { name: string; email: string };
  shippingMethod: string;
  paymentMethod: string;
  paymentReference: string;
  items: { name: string; quantity: number; price: number }[];
};

export type OrderWithItems = Order & { items: OrderItem[] };

export function toPublicOrderSummary(order: OrderWithItems): PublicOrderSummary {
  return {
    orderNumber: order.orderNumber,
    total: order.total,
    subtotal: order.subtotal,
    shippingCost: order.shippingCost,
    discount: order.discount,
    couponDiscount: order.couponDiscount,
    customer: {
      name: order.customerName,
      email: order.customerEmail,
    },
    shippingMethod: order.shippingMethod,
    paymentMethod: order.paymentMethod,
    paymentReference: order.paymentReference,
    items: order.items.map((item) => ({
      name: item.productName,
      quantity: item.quantity,
      price: item.price,
    })),
  };
}

export async function getOrderByNumber(
  orderNumber: string,
): Promise<OrderWithItems | null> {
  return prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });
}
