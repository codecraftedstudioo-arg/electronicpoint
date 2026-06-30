import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CATEGORY_META } from "@/data/navigation";
import { AccesoriosSubcategoryFilters } from "@/components/catalog/AccesoriosSubcategoryFilters";
import { ProductGrid } from "@/components/product/ProductGrid";
import {
  countAccesoriosSubcategoryProducts,
  getAccesoriosCatalogProducts,
  getAccesoriosSubcategories,
  getAccesoriosSubcategoryProducts,
  getCategoryMeta,
} from "@/lib/products";
import {
  LEGACY_ACCESORIOS_SLUG_ALIASES,
  REMOVED_ACCESORIOS_SUB_SLUGS,
  resolveAccesoriosSubSlug,
} from "@/lib/accesorios-catalog";

export const revalidate = 300;

type Props = {
  params: Promise<{ slug?: string[] }>;
};

const CATEGORY = "accesorios1";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const meta = CATEGORY_META[CATEGORY];
  const subSlug = resolveAccesoriosSubSlug(slug?.[0]);
  if (subSlug) {
    const { sub } = await getAccesoriosSubcategoryProducts(subSlug);
    if (sub) {
      return {
        title: `${sub.title} | ${meta.title}`,
        description: sub.description,
      };
    }
  }
  return {
    title: meta.title,
    description: meta.description,
  };
}

export default async function AccesoriosPage({ params }: Props) {
  const { slug } = await params;
  const rawSub = slug?.[0];
  const metaMap = await getCategoryMeta();
  const meta = metaMap[CATEGORY] ?? CATEGORY_META[CATEGORY];

  if (rawSub && REMOVED_ACCESORIOS_SUB_SLUGS.has(rawSub)) {
    redirect("/accesorios1/");
  }

  if (rawSub && LEGACY_ACCESORIOS_SLUG_ALIASES[rawSub]) {
    redirect(`/accesorios1/${LEGACY_ACCESORIOS_SLUG_ALIASES[rawSub]}/`);
  }

  const catalog = await getAccesoriosCatalogProducts();
  const subcategories = getAccesoriosSubcategories();
  const productCounts = countAccesoriosSubcategoryProducts(catalog);

  let products = catalog;
  let activeSlug: string | undefined;
  let pageDescription = meta.description;

  if (rawSub) {
    const subSlug = resolveAccesoriosSubSlug(rawSub) ?? rawSub;
    const result = await getAccesoriosSubcategoryProducts(subSlug);

    if (!result.sub && result.products.length === 0) {
      notFound();
    }

    products = result.products;
    activeSlug = result.sub?.slug ?? subSlug;
    pageDescription = result.sub?.description ?? pageDescription;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 border-b border-ep-border pb-8">
        <p className="text-sm uppercase tracking-wider text-ep-green">Catálogo</p>
        <h1 className="mt-2 text-3xl font-bold text-ep-text sm:text-4xl">{meta.title}</h1>
        <p className="mt-3 max-w-2xl text-ep-muted">{pageDescription}</p>
        {!rawSub && (
          <p className="mt-2 text-sm text-ep-muted">
            {catalog.length} {catalog.length === 1 ? "producto" : "productos"} en total
          </p>
        )}
      </header>

      <AccesoriosSubcategoryFilters
        subcategories={subcategories}
        activeSlug={activeSlug}
        productCounts={productCounts}
      />

      <ProductGrid products={products} />
    </div>
  );
}
