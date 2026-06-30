import { getSiteSettings } from "@/lib/products";
import { WhatsAppFab } from "@/components/contact/WhatsAppFab";

export async function WhatsAppFabWrapper() {
  const settings = await getSiteSettings();
  return <WhatsAppFab whatsapp={settings.whatsapp} />;
}
