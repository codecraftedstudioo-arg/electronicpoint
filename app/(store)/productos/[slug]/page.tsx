import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/product/ProductDetailView";
import { ProductJsonLd } from "@/components/seo/ProductJsonLd";
import { getProductBySlug } from "@/lib/products";
import { getSimilarProducts } from "@/lib/similar-products";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

export const revalidate = 300;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Producto no encontrado" };

  const description =
    product.description?.trim() || `${product.name} — Electronic Point`;
  const productUrl = absoluteUrl(`/productos/${slug}/`);
  const ogImage = product.image
    ? product.image.startsWith("http")
      ? product.image
      : absoluteUrl(product.image)
    : undefined;

  return {
    title: product.name,
    description,
    alternates: {
      canonical: productUrl,
    },
    openGraph: {
      title: product.name,
      description,
      url: productUrl,
      siteName: SITE_NAME,
      locale: "es_AR",
      type: "website",
      images: ogImage ? [ogImage] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const similarProducts = await getSimilarProducts(product);

  return (
    <>
      <ProductJsonLd product={product} />
      <ProductDetailView product={product} similarProducts={similarProducts} />
    </>
  );
}
