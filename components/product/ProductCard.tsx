"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { ProductPriceDisplay, ProductDiscountBadge } from "@/components/product/ProductPriceDisplay";
import { getProductCoverImage, getProductImages } from "@/lib/product-images";
import type { Product } from "@/lib/types";
import { MiniSparkline } from "@/components/trading/MiniSparkline";
import { Button } from "@/components/ui/Button";

type ProductCardProps = {
  product: Product;
  index?: number;
};

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addItem } = useCart();
  const change = product.battery ? product.battery - 85 : 2.1;
  const positive = change >= 0;
  const images = getProductImages(product);
  const cover = getProductCoverImage(product);
  const secondary = images[1];
  const [hovered, setHovered] = useState(false);
  const displaySrc =
    hovered && secondary ? secondary : cover ?? images[0];

  return (
    <article
      className="theme-surface group animate-fade-up flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-ep-border bg-ep-surface shadow-ep-card transition-all duration-300 hover:border-ep-green/30"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <Link
        href={product.url}
        className="product-card-media relative aspect-[3/4] w-full overflow-hidden bg-ep-media"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {displaySrc ? (
          <Image
            src={displaySrc}
            alt={product.name}
            fill
            className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width:640px) 50vw, (max-width:1024px) 33vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-ep-muted">
            Sin imagen
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-col gap-1">
          <ProductDiscountBadge product={product} />
          {product.freeShipping && (
            <span className="rounded-md bg-ep-green/90 px-2 py-0.5 text-[10px] font-bold uppercase text-ep-on-green">
              Envío gratis
            </span>
          )}
          {!product.inStock && (
            <span className="rounded-md bg-ep-red/90 px-2 py-0.5 text-[10px] font-bold uppercase text-ep-on-red">
              Sin stock
            </span>
          )}
        </div>

        {images.length > 1 && (
          <span className="absolute bottom-3 left-3 rounded-md border border-ep-border/60 bg-ep-chip px-2 py-0.5 text-[10px] font-mono text-ep-chip-text backdrop-blur-sm">
            +{images.length - 1} fotos
          </span>
        )}
        {product.battery && (
          <div className="absolute bottom-3 right-3 rounded-lg border border-ep-border/60 bg-ep-chip px-2 py-1 backdrop-blur-sm">
            <span className="text-[10px] text-ep-chip-text">Batería</span>
            <p className="font-mono text-sm font-bold text-ep-green">
              {product.battery}%
            </p>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between">
          <MiniSparkline positive={positive} />
          <span
            className={`font-mono text-xs ${positive ? "text-ep-green" : "text-ep-red"}`}
          >
            {positive ? "+" : ""}
            {change.toFixed(1)}%
          </span>
        </div>

        <Link href={product.url}>
          <h3 className="line-clamp-2 text-sm font-medium leading-snug text-ep-text group-hover:text-ep-green">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto pt-4">
          <ProductPriceDisplay product={product} size="sm" />

          <Button
            className="mt-3 w-full text-xs"
            disabled={!product.inStock}
            onClick={() => addItem(product)}
          >
            {product.inStock ? "Comprar" : "Sin stock"}
          </Button>
        </div>
      </div>
    </article>
  );
}
