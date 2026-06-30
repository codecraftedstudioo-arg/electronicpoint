import type { Metadata } from "next";
import { CATEGORY_META } from "@/data/navigation";
import { ProductGrid } from "@/components/product/ProductGrid";
import { getAuricularesProducts, getCategoryMeta } from "@/lib/products";

export const revalidate = 300;

const meta = CATEGORY_META.auriculares;

export const metadata: Metadata = {
  title: meta.title,
  description: meta.description,
};

export default async function AuricularesPage() {
  const products = await getAuricularesProducts();
  const metaMap = await getCategoryMeta();
  const pageMeta = metaMap.auriculares ?? meta;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-10 border-b border-ep-border pb-8">
        <p className="text-sm uppercase tracking-wider text-ep-green">Catálogo</p>
        <h1 className="mt-2 text-3xl font-bold text-ep-text sm:text-4xl">{pageMeta.title}</h1>
        <p className="mt-3 max-w-2xl text-ep-muted">{pageMeta.description}</p>
      </header>
      <ProductGrid products={products} />
    </div>
  );
}
