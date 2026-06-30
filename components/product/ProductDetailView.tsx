"use client";

import Link from "next/link";
import { getProductImages } from "@/lib/product-images";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductDetailContent } from "@/components/product/ProductDetailContent";
import { SimilarProducts } from "@/components/product/SimilarProducts";
import { ProductPriceDisplay } from "@/components/product/ProductPriceDisplay";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/lib/types";
import { MiniSparkline } from "@/components/trading/MiniSparkline";
import { Button } from "@/components/ui/Button";

type Props = {
  product: Product;
  similarProducts?: Product[];
};

export function ProductDetailView({ product, similarProducts = [] }: Props) {
  const { addItem } = useCart();
  const change = product.battery ? product.battery - 85 : 1.5;
  const galleryImages = getProductImages(product);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="mb-8 text-sm text-ep-muted">
        <Link href="/" className="hover:text-ep-green">
          Inicio
        </Link>
        <span className="mx-2">/</span>
        <Link
          href={`/${product.categories[0]}/`}
          className="hover:text-ep-green"
        >
          {product.categories[0]}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ep-text">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery images={galleryImages} alt={product.name} />

        <div>
          <div className="flex items-center gap-3">
            <MiniSparkline positive={change >= 0} />
            <span
              className={`font-mono text-sm ${change >= 0 ? "text-ep-green" : "text-ep-red"}`}
            >
              {change >= 0 ? "+" : ""}
              {change.toFixed(1)}%
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold text-ep-text sm:text-3xl">{product.name}</h1>

          {product.battery && (
            <p className="mt-2 text-sm text-ep-muted">
              Batería al{" "}
              <span className="font-mono text-ep-green">{product.battery}%</span>
            </p>
          )}

          <div className="theme-surface mt-8 rounded-2xl border border-ep-border bg-ep-surface p-6 shadow-ep-card">
            <ProductPriceDisplay
              product={product}
              size="lg"
              label="Precio de mercado"
            />
            {product.freeShipping && (
              <p className="mt-2 text-sm text-ep-green">Envío gratis</p>
            )}
          </div>

          <div className="mt-6">
            <Button
              className="w-full sm:w-auto"
              disabled={!product.inStock}
              onClick={() => addItem(product)}
            >
              {product.inStock ? "Agregar al carrito" : "Sin stock"}
            </Button>
          </div>

          <p className="mt-6 text-sm text-ep-muted">
            3 y 6 cuotas sin interés · Garantía 3 meses en iPhones usados
          </p>
        </div>
      </div>

      <ProductDetailContent
        description={product.description}
        specifications={product.specifications}
      />

      <SimilarProducts products={similarProducts} />
    </div>
  );
}
