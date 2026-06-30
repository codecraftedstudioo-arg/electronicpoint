"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

type ProductGalleryProps = {
  images: string[];
  alt: string;
};

export function ProductGallery({ images, alt }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const total = images.length;

  const goTo = useCallback(
    (index: number) => {
      if (total === 0) return;
      setActive((index + total) % total);
    },
    [total],
  );

  useEffect(() => {
    setActive(0);
  }, [images]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goTo(active - 1);
      if (e.key === "ArrowRight") goTo(active + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, goTo]);

  if (total === 0) {
    return (
      <div className="theme-surface flex aspect-square items-center justify-center rounded-2xl border border-ep-border bg-ep-surface text-ep-muted">
        Sin imagen
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-ep-border bg-ep-media">
        <Image
          key={images[active]}
          src={images[active]}
          alt={`${alt} — imagen ${active + 1} de ${total}`}
          fill
          className="object-contain"
          sizes="(max-width:1024px) 100vw, 50vw"
          priority={active === 0}
        />

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              className="theme-surface absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-ep-border bg-ep-chip text-ep-text backdrop-blur-sm transition-colors hover:border-ep-green/50 hover:text-ep-green"
              aria-label="Imagen anterior"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              className="theme-surface absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-ep-border bg-ep-chip text-ep-text backdrop-blur-sm transition-colors hover:border-ep-green/50 hover:text-ep-green"
              aria-label="Imagen siguiente"
            >
              ›
            </button>
            <span className="absolute bottom-3 right-3 rounded-full border border-ep-border/60 bg-ep-chip px-2.5 py-1 text-xs font-mono text-ep-chip-text backdrop-blur-sm">
              {active + 1} / {total}
            </span>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-ep-media transition-colors sm:h-20 sm:w-20 ${
                i === active
                  ? "border-ep-green"
                  : "border-ep-border opacity-70 hover:opacity-100"
              }`}
              aria-label={`Ver imagen ${i + 1}`}
              aria-current={i === active}
            >
              <Image
                src={src}
                alt=""
                fill
                className="object-cover"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
