import type { Order, OrderItem } from "@prisma/client";
import { sendEmail } from "@/lib/email-client";
import { formatPriceARS } from "@/lib/format";
import {
  getPaymentMethodLabel,
  getShippingMethodLabel,
} from "@/lib/payment-methods";
import { getSiteSettings } from "@/lib/products";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

export type OrderWithItems = Order & { items: OrderItem[] };

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function paymentNextSteps(paymentMethod: string): string {
  switch (paymentMethod) {
    case "bank_transfer":
      return "Te contactaremos por email o WhatsApp con los datos bancarios para completar el pago.";
    case "cash":
      return "Podés abonar en efectivo al retirar en nuestro local.";
    case "mercado_pago":
      return "Te enviaremos un link o instrucciones de Mercado Pago para finalizar el pago.";
    case "credit_card":
    case "debit_card":
      return "Nuestro equipo coordinará el pago con tarjeta (3 y 6 cuotas sin interés disponibles).";
    default:
      return "Nuestro equipo se pondrá en contacto para coordinar el pago.";
  }
}

function renderItemsTable(items: OrderItem[]): string {
  const rows = items
    .map(
      (item) => `
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #e5e7eb;">${escapeHtml(item.productName)}</td>
          <td style="padding:8px 4px;border-bottom:1px solid #e5e7eb;text-align:center;">${item.quantity}</td>
          <td style="padding:8px 0;border-bottom:1px solid #e5e7eb;text-align:right;">${formatPriceARS(item.price)}</td>
        </tr>`,
    )
    .join("");

  return `
    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px;">
      <thead>
        <tr>
          <th align="left" style="padding-bottom:8px;color:#6b7280;font-size:12px;text-transform:uppercase;">Producto</th>
          <th align="center" style="padding-bottom:8px;color:#6b7280;font-size:12px;text-transform:uppercase;">Cant.</th>
          <th align="right" style="padding-bottom:8px;color:#6b7280;font-size:12px;text-transform:uppercase;">Precio</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>`;
}

function emailLayout(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="es">
  <body style="margin:0;padding:0;background:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111827;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:24px 12px;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
            <tr>
              <td style="background:#00c853;padding:20px 24px;">
                <p style="margin:0;font-size:18px;font-weight:700;color:#ffffff;">${escapeHtml(SITE_NAME)}</p>
                <p style="margin:6px 0 0;font-size:14px;color:#e8f5e9;">${escapeHtml(title)}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:24px;">${body}</td>
            </tr>
            <tr>
              <td style="padding:16px 24px;background:#f9fafb;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280;">
                Este es un mensaje automático de ${escapeHtml(SITE_NAME)}.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function buildCustomerEmailHtml(
  order: OrderWithItems,
  settings: { phone: string; whatsapp: string; email: string; address: string },
): string {
  const shippingLabel = getShippingMethodLabel(order.shippingMethod);
  const paymentLabel = getPaymentMethodLabel(order.paymentMethod);
  const addressBlock =
    order.shippingMethod === "pickup"
      ? `<p style="margin:0 0 8px;"><strong>Retiro:</strong> ${escapeHtml(settings.address)}</p>`
      : `<p style="margin:0 0 8px;"><strong>Envío a:</strong> ${escapeHtml(order.customerAddress)}, ${escapeHtml(order.city)}, ${escapeHtml(order.province)} (${escapeHtml(order.postalCode)})</p>`;

  const body = `
    <p style="margin:0 0 16px;font-size:16px;">Hola <strong>${escapeHtml(order.customerName)}</strong>,</p>
    <p style="margin:0 0 20px;line-height:1.6;">Recibimos tu pedido <strong>#${escapeHtml(order.orderNumber)}</strong>. A continuación el resumen:</p>
    ${renderItemsTable(order.items)}
    <table width="100%" style="margin-top:16px;font-size:14px;">
      <tr><td style="padding:4px 0;color:#6b7280;">Subtotal</td><td align="right">${formatPriceARS(order.subtotal)}</td></tr>
      ${
        order.discount > 0
          ? `<tr><td style="padding:4px 0;color:#6b7280;">Descuento</td><td align="right">-${formatPriceARS(order.discount)}</td></tr>`
          : ""
      }
      <tr><td style="padding:4px 0;color:#6b7280;">Envío</td><td align="right">${order.shippingCost === 0 ? "Gratis" : formatPriceARS(order.shippingCost)}</td></tr>
      <tr><td style="padding:8px 0;font-weight:700;font-size:16px;">Total</td><td align="right" style="font-weight:700;font-size:16px;color:#00a844;">${formatPriceARS(order.total)}</td></tr>
    </table>
    <div style="margin-top:24px;padding:16px;background:#f9fafb;border-radius:8px;font-size:14px;line-height:1.6;">
      <p style="margin:0 0 8px;"><strong>Envío:</strong> ${escapeHtml(shippingLabel)}</p>
      ${addressBlock}
      <p style="margin:0 0 8px;"><strong>Pago:</strong> ${escapeHtml(paymentLabel)}</p>
      <p style="margin:0;">${escapeHtml(paymentNextSteps(order.paymentMethod))}</p>
    </div>
    <p style="margin:24px 0 0;font-size:14px;line-height:1.6;color:#374151;">
      Si tenés dudas, escribinos por WhatsApp al ${escapeHtml(settings.whatsapp)} o al teléfono ${escapeHtml(settings.phone)}.
    </p>`;

  return emailLayout(`Pedido #${order.orderNumber} confirmado`, body);
}

function buildAdminEmailHtml(
  order: OrderWithItems,
  settings: { phone: string; email: string },
): string {
  const adminUrl = absoluteUrl(`/admin/orders/${order.id}`);
  const body = `
    <p style="margin:0 0 16px;font-size:16px;">Nuevo pedido de <strong>${escapeHtml(order.customerName)}</strong>.</p>
    <table style="font-size:14px;line-height:1.7;margin-bottom:20px;">
      <tr><td style="color:#6b7280;padding-right:12px;">Nº pedido</td><td><strong>${escapeHtml(order.orderNumber)}</strong></td></tr>
      <tr><td style="color:#6b7280;padding-right:12px;">Cliente</td><td>${escapeHtml(order.customerName)}</td></tr>
      <tr><td style="color:#6b7280;padding-right:12px;">Email</td><td><a href="mailto:${escapeHtml(order.customerEmail)}">${escapeHtml(order.customerEmail)}</a></td></tr>
      <tr><td style="color:#6b7280;padding-right:12px;">Teléfono</td><td>${escapeHtml(order.customerPhone)}</td></tr>
      ${order.customerDni ? `<tr><td style="color:#6b7280;padding-right:12px;">DNI</td><td>${escapeHtml(order.customerDni)}</td></tr>` : ""}
      <tr><td style="color:#6b7280;padding-right:12px;">Total</td><td><strong>${formatPriceARS(order.total)}</strong></td></tr>
      <tr><td style="color:#6b7280;padding-right:12px;">Pago</td><td>${escapeHtml(getPaymentMethodLabel(order.paymentMethod))}</td></tr>
      <tr><td style="color:#6b7280;padding-right:12px;">Envío</td><td>${escapeHtml(getShippingMethodLabel(order.shippingMethod))}</td></tr>
    </table>
    ${renderItemsTable(order.items)}
    ${
      order.notes
        ? `<p style="margin:16px 0 0;font-size:14px;"><strong>Notas:</strong> ${escapeHtml(order.notes)}</p>`
        : ""
    }
    <p style="margin:24px 0 0;">
      <a href="${adminUrl}" style="display:inline-block;background:#00c853;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600;font-size:14px;">
        Ver pedido en el panel
      </a>
    </p>
    <p style="margin:12px 0 0;font-size:12px;color:#6b7280;">Respondé al cliente desde ${escapeHtml(settings.email)} si necesitás coordinar el pago.</p>`;

  return emailLayout(`Nuevo pedido #${order.orderNumber}`, body);
}

export type OrderNotificationResult = {
  customer: { sent: boolean; skipped?: boolean; error?: string };
  admin: { sent: boolean; skipped?: boolean; error?: string };
};

export async function sendOrderNotifications(
  order: OrderWithItems,
): Promise<OrderNotificationResult> {
  const settings = await getSiteSettings();
  const result: OrderNotificationResult = {
    customer: { sent: false },
    admin: { sent: false },
  };

  try {
    result.customer = await sendEmail({
      to: order.customerEmail,
      subject: `Pedido confirmado #${order.orderNumber} — ${SITE_NAME}`,
      html: buildCustomerEmailHtml(order, settings),
      replyTo: settings.email,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    console.error("[order-email] customer:", message);
    result.customer = { sent: false, error: message };
  }

  try {
    result.admin = await sendEmail({
      to: settings.email,
      subject: `Nuevo pedido #${order.orderNumber} — ${order.customerName}`,
      html: buildAdminEmailHtml(order, settings),
      replyTo: order.customerEmail,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    console.error("[order-email] admin:", message);
    result.admin = { sent: false, error: message };
  }

  return result;
}
