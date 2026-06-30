import type { Product } from "@/lib/types";
import { absoluteUrl } from "@/lib/site";
import { getProductPricing } from "@/lib/product-pricing";
import { JsonLd } from "@/components/seo/JsonLd";

function toAbsoluteImage(url: string): string {
  return url.startsWith("http") ? url : absoluteUrl(url);
}

function productImages(product: Product): string[] {
  const urls = product.images?.length
    ? product.images
    : product.image
      ? [product.image]
      : [];
  return urls.map(toAbsoluteImage);
}

export function ProductJsonLd({ product }: { product: Product }) {
  const images = productImages(product);
  const productUrl = absoluteUrl(product.url);

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description?.trim() || product.name,
    sku: product.slug,
    url: productUrl,
  };

  if (images.length === 1) data.image = images[0];
  else if (images.length > 1) data.image = images;

  if (product.brand) {
    data.brand = { "@type": "Brand", name: product.brand };
  }

  if (product.price != null) {
    const pricing = getProductPricing(product);
    const offers: Record<string, unknown> = {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "ARS",
      price: pricing.salePrice,
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition:
        product.battery != null
          ? "https://schema.org/UsedCondition"
          : "https://schema.org/NewCondition",
    };

    if (pricing.hasDiscount && pricing.compareAtPrice != null) {
      offers.priceSpecification = {
        "@type": "UnitPriceSpecification",
        price: pricing.salePrice,
        priceCurrency: "ARS",
        referenceQuantity: {
          "@type": "QuantitativeValue",
          value: 1,
          unitCode: "C62",
        },
      };
    }

    data.offers = offers;
  }

  return <JsonLd data={data} />;
}
