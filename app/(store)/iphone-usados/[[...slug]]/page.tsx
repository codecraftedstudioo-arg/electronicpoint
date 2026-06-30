import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORY_META } from "@/data/navigation";
import { IPhoneUsadosSubcategoryFilters } from "@/components/catalog/IPhoneUsadosSubcategoryFilters";
import { ProductGrid } from "@/components/product/ProductGrid";
import {
  countIPhoneUsadosSubcategoryProducts,
  filterProductsByIPhoneUsadosSubSlug,
  getIPhoneUsadosSubcategoryDef,
  IPHONE_USADOS_SUBCATEGORIES,
} from "@/lib/iphone-usados-catalog";
import { getProductsByCategory, getCategoryMeta } from "@/lib/products";

export const revalidate = 300;

type Props = {
  params: Promise<{ slug?: string[] }>;
};

const CATEGORY = "iphone-usados";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const metaMap = await getCategoryMeta();
  const meta = metaMap[CATEGORY] ?? CATEGORY_META[CATEGORY];
  const subSlug = slug?.[slug.length - 1];
  const sub = subSlug ? getIPhoneUsadosSubcategoryDef(subSlug) : undefined;
  return {
    title: sub ? `${sub.title} | ${meta.title}` : meta.title,
    description: meta.description,
  };
}

export default async function IPhoneUsadosPage({ params }: Props) {
  const { slug } = await params;
  const catalog = await getProductsByCategory(CATEGORY);
  const metaMap = await getCategoryMeta();
  const meta = metaMap[CATEGORY] ?? CATEGORY_META[CATEGORY];
  const productCounts = countIPhoneUsadosSubcategoryProducts(catalog);

  let products = catalog;
  let activeSlug: string | undefined;

  if (slug && slug.length > 0) {
    const subSlug = slug[slug.length - 1];
    const sub = getIPhoneUsadosSubcategoryDef(subSlug);
    const filtered = filterProductsByIPhoneUsadosSubSlug(subSlug, catalog);

    if (!sub && filtered.length === 0) {
      notFound();
    }

    products = filtered;
    activeSlug = subSlug;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 border-b border-ep-border pb-8">
        <p className="text-sm uppercase tracking-wider text-ep-green">Catálogo</p>
        <h1 className="mt-2 text-3xl font-bold text-ep-text sm:text-4xl">{meta.title}</h1>
        <p className="mt-3 max-w-2xl text-ep-muted">{meta.description}</p>
        {!activeSlug && (
          <p className="mt-2 text-sm text-ep-muted">
            {catalog.length} {catalog.length === 1 ? "producto" : "productos"} en total
          </p>
        )}
      </header>

      <IPhoneUsadosSubcategoryFilters
        subcategories={IPHONE_USADOS_SUBCATEGORIES}
        activeSlug={activeSlug}
        productCounts={productCounts}
      />

      <ProductGrid products={products} />
    </div>
  );
}
