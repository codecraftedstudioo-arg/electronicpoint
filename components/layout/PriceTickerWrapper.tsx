import { getTickerItems } from "@/lib/products";
import { PriceTicker } from "@/components/layout/PriceTicker";

export const dynamic = "force-dynamic";

export async function PriceTickerWrapper() {
  const items = await getTickerItems();
  return <PriceTicker items={items} />;
}
