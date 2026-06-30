import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";
import type {
  PaymentMethodId,
  ShippingMethodId,
} from "@/lib/checkout-types";
import {
  calculateDiscount,
  calculateSubtotal,
  qualifiesForFreeShipping,
} from "@/lib/checkout-totals";
import { quoteShippingOptions } from "@/lib/shipping";
import { mapProductToPublic } from "@/lib/product-mapper";
import { sendOrderNotifications } from "@/lib/order-notifications";
import { validateCoupon, incrementCouponUsage } from "@/lib/coupon-service";
import { processPayment } from "@/lib/payment-gateway";
import type { CreateOrderPayload } from "@/lib/order-payload";

const productInclude = {
  images: { orderBy: { sortOrder: "asc" as const } },
  category: true,
};

export type OrderCustomerInput = {
  name: string;
  email: string;
  phone: string;
  dni?: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  notes?: string;
};

export type OrderItemInput = {
  slug: string;
  quantity: number;
};

function generateOrderNumber(): string {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `EP-${date}-${suffix}`;
}

type ProductRow = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

function aggregateItemQuantities(items: OrderItemInput[]): Map<string, number> {
  const quantities = new Map<string, number>();
  for (const { slug, quantity } of items) {
    if (quantity < 1) {
      throw new Error(`Cantidad inválida para ${slug}`);
    }
    quantities.set(slug, (quantities.get(slug) ?? 0) + quantity);
  }
  return quantities;
}

function assertProductsAvailable(
  quantityBySlug: Map<string, number>,
  productMap: Map<string, ProductRow>,
) {
  for (const [slug, quantity] of quantityBySlug) {
    const row = productMap.get(slug);
    if (!row || !row.inStock || row.stock < quantity) {
      throw new Error(
        `Stock insuficiente para ${row?.name ?? slug}`,
      );
    }
  }
}

async function decrementProductStock(
  tx: Prisma.TransactionClient,
  quantityBySlug: Map<string, number>,
  productMap: Map<string, ProductRow>,
) {
  for (const [slug, quantity] of quantityBySlug) {
    const updated = await tx.product.updateMany({
      where: {
        slug,
        active: true,
        inStock: true,
        stock: { gte: quantity },
      },
      data: { stock: { decrement: quantity } },
    });

    if (updated.count === 0) {
      const row = productMap.get(slug);
      throw new Error(`Stock insuficiente para ${row?.name ?? slug}`);
    }
  }

  await tx.product.updateMany({
    where: {
      slug: { in: [...quantityBySlug.keys()] },
      stock: { lte: 0 },
    },
    data: {
      stock: 0,
      inStock: false,
    },
  });
}

export async function createOrderFromPayload(body: CreateOrderPayload) {
  const { customer, items, shippingMethod, paymentMethod, couponCode } = body;

  const quantityBySlug = aggregateItemQuantities(items);
  const slugs = [...quantityBySlug.keys()];
  const products = await prisma.product.findMany({
    where: { slug: { in: slugs }, active: true },
    include: productInclude,
  });

  if (products.length !== slugs.length) {
    throw new Error("Algunos productos ya no están disponibles");
  }

  const productMap = new Map(products.map((p) => [p.slug, p]));
  assertProductsAvailable(quantityBySlug, productMap);

  const cartItems = items.map(({ slug, quantity }) => {
    const row = productMap.get(slug);
    if (!row) {
      throw new Error(`Producto no disponible: ${slug}`);
    }
    return {
      product: mapProductToPublic(row),
      quantity,
    };
  });

  const subtotal = calculateSubtotal(cartItems);
  const productDiscount = calculateDiscount(cartItems);
  const afterProductDiscount = subtotal - productDiscount;

  let couponDiscount = 0;
  let appliedCouponCode = "";
  if (couponCode?.trim()) {
    const couponResult = await validateCoupon(couponCode, afterProductDiscount);
    if (!couponResult.valid) {
      throw new Error(couponResult.message ?? "Cupón inválido");
    }
    couponDiscount = couponResult.discountAmount;
    appliedCouponCode = couponResult.code;
  }

  const discount = productDiscount + couponDiscount;
  const afterDiscount = subtotal - discount;

  const quotes = quoteShippingOptions({
    province: customer.province,
    city: customer.city,
    postalCode: customer.postalCode,
    subtotalAfterDiscount: afterDiscount,
    items: cartItems,
  });
  const selectedQuote = quotes.find((q) => q.method === shippingMethod);
  if (!selectedQuote) {
    throw new Error("Método de envío inválido");
  }

  let shippingCost = selectedQuote.cost;
  if (shippingMethod !== "pickup" && qualifiesForFreeShipping(cartItems, afterDiscount)) {
    shippingCost = 0;
  }

  const total = afterDiscount + shippingCost;
  const orderNumber = generateOrderNumber();

  const order = await prisma.$transaction(async (tx) => {
    await decrementProductStock(tx, quantityBySlug, productMap);

    return tx.order.create({
      data: {
        orderNumber,
        customerName: customer.name.trim(),
        customerEmail: customer.email.trim().toLowerCase(),
        customerPhone: customer.phone.trim(),
        customerDni: customer.dni?.trim() ?? "",
        customerAddress: customer.address.trim(),
        city: customer.city.trim(),
        province: customer.province.trim(),
        postalCode: customer.postalCode.trim(),
        notes: customer.notes?.trim() ?? "",
        shippingMethod,
        shippingCost,
        paymentMethod,
        discount,
        couponCode: appliedCouponCode,
        couponDiscount,
        subtotal,
        total,
        items: {
          create: cartItems.map(({ product, quantity }) => ({
            productSlug: product.slug,
            productName: product.name,
            price: product.price ?? 0,
            quantity,
          })),
        },
      },
      include: { items: true },
    });
  });

  if (appliedCouponCode) {
    await incrementCouponUsage(appliedCouponCode);
  }

  const payment = await processPayment({
    orderNumber: order.orderNumber,
    amount: order.total,
    method: paymentMethod as PaymentMethodId,
    customerEmail: order.customerEmail,
    customerName: order.customerName,
  });

  if (payment.transactionId) {
    await prisma.order.update({
      where: { id: order.id },
      data: { paymentReference: payment.transactionId },
    });
    order.paymentReference = payment.transactionId;
  }

  void sendOrderNotifications(order).catch((error) => {
    console.error("[order-email] unexpected:", error);
  });

  return { order, payment };
}
