import type { PaymentMethodId } from "@/lib/checkout-types";
import { absoluteUrl } from "@/lib/site";

export type PaymentIntent = {
  orderNumber: string;
  amount: number;
  method: PaymentMethodId;
  customerEmail: string;
  customerName: string;
};

export type PaymentResult = {
  success: boolean;
  transactionId?: string;
  message: string;
  paymentUrl?: string;
  instructions?: string[];
};

type BankDetails = {
  bankName?: string;
  accountHolder?: string;
  cbu?: string;
  alias?: string;
};

function getBankDetails(): BankDetails {
  return {
    bankName: process.env.BANK_NAME?.trim(),
    accountHolder: process.env.BANK_ACCOUNT_HOLDER?.trim(),
    cbu: process.env.BANK_CBU?.trim(),
    alias: process.env.BANK_ALIAS?.trim(),
  };
}

function buildBankTransferInstructions(orderNumber: string, amount: number): string[] {
  const bank = getBankDetails();
  const lines = [
    `Referencia del pedido: ${orderNumber}`,
    `Monto a transferir: $${amount.toLocaleString("es-AR")}`,
  ];

  if (bank.accountHolder) lines.push(`Titular: ${bank.accountHolder}`);
  if (bank.bankName) lines.push(`Banco: ${bank.bankName}`);
  if (bank.cbu) lines.push(`CBU: ${bank.cbu}`);
  if (bank.alias) lines.push(`Alias: ${bank.alias}`);

  lines.push(
    "Enviá el comprobante por WhatsApp o email para confirmar el pago.",
  );

  return lines;
}

async function createMercadoPagoPreference(
  intent: PaymentIntent,
): Promise<{ url?: string; id?: string }> {
  const token = process.env.MP_ACCESS_TOKEN?.trim();
  if (!token) return {};

  const response = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      items: [
        {
          title: `Pedido ${intent.orderNumber}`,
          quantity: 1,
          unit_price: intent.amount,
          currency_id: "ARS",
        },
      ],
      payer: { email: intent.customerEmail, name: intent.customerName },
      external_reference: intent.orderNumber,
      back_urls: {
        success: absoluteUrl(`/checkout/confirmacion/?order=${intent.orderNumber}`),
        failure: absoluteUrl("/checkout/?step=payment"),
        pending: absoluteUrl(`/checkout/confirmacion/?order=${intent.orderNumber}`),
      },
      auto_return: "approved",
      notification_url: absoluteUrl("/api/webhooks/mercadopago"),
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    console.error("[mercadopago] preference error:", response.status, body);
    return {};
  }

  const data = (await response.json()) as {
    id?: string;
    init_point?: string;
    sandbox_init_point?: string;
  };

  const url =
    process.env.NODE_ENV === "production"
      ? data.init_point
      : data.sandbox_init_point ?? data.init_point;

  return { url, id: data.id };
}

export async function processPayment(intent: PaymentIntent): Promise<PaymentResult> {
  switch (intent.method) {
    case "mercado_pago": {
      const mp = await createMercadoPagoPreference(intent);
      if (mp.url) {
        return {
          success: true,
          transactionId: mp.id,
          paymentUrl: mp.url,
          message: "Completá el pago en Mercado Pago para confirmar tu pedido.",
        };
      }
      return {
        success: true,
        message:
          "Pedido registrado. Te contactaremos con un link de Mercado Pago para finalizar el pago.",
        instructions: [
          "Si no recibís el link en minutos, escribinos por WhatsApp.",
        ],
      };
    }
    case "bank_transfer":
      return {
        success: true,
        message: "Transferencia pendiente. Usá estos datos para pagar:",
        instructions: buildBankTransferInstructions(intent.orderNumber, intent.amount),
      };
    case "credit_card":
    case "debit_card":
      return {
        success: true,
        message: "Pago con tarjeta registrado.",
        instructions: [
          "Nuestro equipo se comunicará para coordinar el cobro (3 y 6 cuotas sin interés disponibles).",
        ],
      };
    case "cash":
      return {
        success: true,
        message: "Pago en efectivo al retirar en el local.",
        instructions: [
          "Presentá tu número de pedido en Costa Rica 5509, Palermo.",
        ],
      };
    default:
      return { success: false, message: "Método de pago no soportado" };
  }
}
