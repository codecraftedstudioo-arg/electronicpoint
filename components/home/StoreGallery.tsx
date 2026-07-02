"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

const STORE_IMAGE = {
  src: "/images/store/store-3.webp",
  width: 1536,
  height: 1024,
  alt: "Vista del local Electronic Point",
} as const;

export function StoreGallery() {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const closeLightbox = useCallback(() => setLightboxOpen(false), []);

  useEffect(() => {
    if (!lightboxOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen, closeLightbox]);

  return (
    <>
      <section className="theme-surface border-t border-ep-border bg-ep-bg py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center sm:mb-10">
            <p className="text-sm uppercase tracking-wider text-ep-green">
              Costa Rica 5509, CABA
            </p>
            <h2 className="mt-1 text-2xl font-bold text-ep-text sm:text-3xl">
              Nuestro local
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-ep-muted sm:text-base">
              Conocé el espacio donde probamos y entregamos cada dispositivo.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="group theme-surface relative mx-auto block w-full max-w-5xl overflow-hidden rounded-2xl border border-ep-border bg-ep-surface shadow-ep-card transition-all duration-300 hover:border-ep-green/50 hover:shadow-[var(--ep-shadow-accent-hover-lg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ep-green"
            aria-label={`Ampliar: ${STORE_IMAGE.alt}`}
          >
            <div
              className="relative w-full"
              style={{
                aspectRatio: `${STORE_IMAGE.width} / ${STORE_IMAGE.height}`,
              }}
            >
              <Image
                src={STORE_IMAGE.src}
                alt={STORE_IMAGE.alt}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                sizes="(max-width: 768px) 100vw, 1024px"
                priority
              />
            </div>
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
            <span className="pointer-events-none absolute bottom-3 right-3 rounded-full border border-white/20 bg-black/50 px-2.5 py-1 text-xs text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
              Ampliar
            </span>
          </button>
        </div>
      </section>

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Galería del local ampliada"
          onClick={closeLightbox}
        >
          <button
            type="button"
            onClick={closeLightbox}
            className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-2xl text-white transition-colors hover:bg-white/20"
            aria-label="Cerrar"
          >
            ×
          </button>

          <div
            className="relative flex max-h-[90vh] w-full max-w-6xl items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={STORE_IMAGE.src}
              alt={STORE_IMAGE.alt}
              width={STORE_IMAGE.width}
              height={STORE_IMAGE.height}
              className="max-h-[90vh] w-auto max-w-full object-contain"
              sizes="100vw"
              priority
            />
          </div>
        </div>
      )}
    </>
  );
}
