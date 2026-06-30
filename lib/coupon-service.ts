import { prisma } from "@/lib/db";

export type CouponValidation = {
  valid: boolean;
  code: string;
  discountAmount: number;
  message?: string;
};

export async function validateCoupon(
  code: string,
  subtotalAfterProductDiscounts: number,
): Promise<CouponValidation> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, code: normalized, discountAmount: 0, message: "Código inválido" };
  }

  const coupon = await prisma.coupon.findFirst({
    where: { code: normalized, active: true },
  });

  if (!coupon) {
    return { valid: false, code: normalized, discountAmount: 0, message: "Cupón no encontrado" };
  }

  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return { valid: false, code: normalized, discountAmount: 0, message: "Cupón vencido" };
  }

  if (coupon.maxUses != null && coupon.usedCount >= coupon.maxUses) {
    return { valid: false, code: normalized, discountAmount: 0, message: "Cupón agotado" };
  }

  if (subtotalAfterProductDiscounts < coupon.minSubtotal) {
    return {
      valid: false,
      code: normalized,
      discountAmount: 0,
      message: `Mínimo de compra: $${coupon.minSubtotal.toLocaleString("es-AR")}`,
    };
  }

  let discountAmount = 0;
  if (coupon.type === "percent") {
    discountAmount = Math.round((subtotalAfterProductDiscounts * coupon.value) / 100);
  } else {
    discountAmount = coupon.value;
  }

  discountAmount = Math.min(discountAmount, subtotalAfterProductDiscounts);

  return { valid: true, code: normalized, discountAmount };
}

export async function incrementCouponUsage(code: string) {
  await prisma.coupon.updateMany({
    where: { code: code.trim().toUpperCase() },
    data: { usedCount: { increment: 1 } },
  });
}
