"use client";

import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import type { Product } from "@/lib/types";

type SlidesPerViewConfig = {
  base?: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
  "2xl"?: number;
};

type ProductCarouselProps = {
  products: Product[];
  slidesPerView?: SlidesPerViewConfig;
  showDots?: boolean;
};

const DEFAULT_SLIDES: Required<SlidesPerViewConfig> = {
  base: 1,
  sm: 2,
  md: 2,
  lg: 4,
  xl: 4,
  "2xl": 4,
};

function useSlidesPerView(config?: SlidesPerViewConfig) {
  const [slidesPerView, setSlidesPerView] = useState(
    () => config?.base ?? DEFAULT_SLIDES.base,
  );

  useEffect(() => {
    const merged = { ...DEFAULT_SLIDES, ...config };

    const update = () => {
      if (window.matchMedia("(min-width: 1536px)").matches) {
        setSlidesPerView(merged["2xl"]);
      } else if (window.matchMedia("(min-width: 1280px)").matches) {
        setSlidesPerView(merged.xl);
      } else if (window.matchMedia("(min-width: 1024px)").matches) {
        setSlidesPerView(merged.lg);
      } else if (window.matchMedia("(min-width: 768px)").matches) {
        setSlidesPerView(merged.md);
      } else if (window.matchMedia("(min-width: 640px)").matches) {
        setSlidesPerView(merged.sm);
      } else {
        setSlidesPerView(merged.base);
      }
    };

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- config presets are module-level constants
  }, [config?.base, config?.sm, config?.md, config?.lg, config?.xl, config?.["2xl"]]);

  return slidesPerView;
}

export function ProductCarousel({
  products,
  slidesPerView: slidesPerViewConfig,
  showDots = true,
}: ProductCarouselProps) {
  const [index, setIndex] = useState(0);
  const slidesPerView = useSlidesPerView(slidesPerViewConfig);
  const viewportRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const [slideWidth, setSlideWidth] = useState(0);

  const maxIndex = Math.max(0, products.length - slidesPerView);
  const totalPages = maxIndex + 1;

  useEffect(() => {
    setIndex((current) => Math.min(current, maxIndex));
  }, [maxIndex]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const updateSlideWidth = () => {
      setSlideWidth(viewport.clientWidth / slidesPerView);
    };

    updateSlideWidth();

    const observer = new ResizeObserver(updateSlideWidth);
    observer.observe(viewport);

    return () => observer.disconnect();
  }, [slidesPerView]);

  const goTo = useCallback(
    (next: number) => {
      setIndex(Math.max(0, Math.min(next, maxIndex)));
    },
    [maxIndex],
  );

  const onTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e: TouchEvent) => {
    if (touchStartX.current == null) return;
    const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) goTo(index + 1);
    else goTo(index - 1);
  };

  if (products.length === 0) return null;

  const showControls = products.length > slidesPerView;
  const offsetPx = slideWidth > 0 ? index * slideWidth : 0;

  return (
    <div className="relative">
      {showControls && (
        <>
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            disabled={index === 0}
            className="theme-surface absolute -left-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-ep-border bg-ep-chip text-lg text-ep-text backdrop-blur-sm transition-colors hover:border-ep-green/50 hover:text-ep-green disabled:pointer-events-none disabled:opacity-30 sm:flex lg:-left-5"
            aria-label="Productos anteriores"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            disabled={index >= maxIndex}
            className="theme-surface absolute -right-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-ep-border bg-ep-chip text-lg text-ep-text backdrop-blur-sm transition-colors hover:border-ep-green/50 hover:text-ep-green disabled:pointer-events-none disabled:opacity-30 sm:flex lg:-right-5"
            aria-label="Productos siguientes"
          >
            ›
          </button>
        </>
      )}

      <div
        ref={viewportRef}
        className="w-full overflow-hidden"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="flex transition-transform duration-300 ease-out"
          style={{
            transform: slideWidth > 0 ? `translate3d(-${offsetPx}px, 0, 0)` : undefined,
          }}
        >
          {products.map((product, i) => (
            <div
              key={product.slug}
              className="box-border shrink-0 grow-0 px-2 sm:px-3"
              style={slideWidth > 0 ? { width: slideWidth } : { width: `${100 / slidesPerView}%` }}
            >
              <ProductCard product={product} index={i} />
            </div>
          ))}
        </div>
      </div>

      {showControls && showDots && (
        <div className="mt-6 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, page) => (
            <button
              key={page}
              type="button"
              onClick={() => goTo(page)}
              className={`h-2 rounded-full transition-all ${
                page === index
                  ? "w-6 bg-ep-green"
                  : "w-2 bg-ep-border hover:bg-ep-muted"
              }`}
              aria-label={`Ir a página ${page + 1}`}
              aria-current={page === index}
            />
          ))}
        </div>
      )}
    </div>
  );
}
