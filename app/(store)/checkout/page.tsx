import type { Metadata } from "next";
import { CheckoutWizard } from "@/components/checkout/CheckoutWizard";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Finalizá tu compra en Electronic Point.",
};

export default function CheckoutPage() {
  return <CheckoutWizard />;
}
