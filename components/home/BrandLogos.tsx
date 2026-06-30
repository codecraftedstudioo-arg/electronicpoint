import Image from "next/image";
import Link from "next/link";

const BRANDS = [
  { name: "Apple", href: "/apple/", image: "/images/brands/apple.webp" },
  { name: "Samsung", href: "/accesorios1/samsung/", image: "/images/brands/samsung.webp" },
  { name: "Anker", href: "/accesorios1/anker/", image: "/images/brands/anker.webp" },
  { name: "Xiaomi", href: "/accesorios1/xiaomi/", image: "/images/brands/xiaomi.webp" },
  { name: "Belkin", href: "/accesorios1/belkin/", image: "/images/brands/belkin.webp" },
  { name: "LDNIO", href: "/accesorios1/ldnio/", image: "/images/brands/ldnio.webp" },
  { name: "ArtsCase", href: "/accesorios1/artscase/", image: "/images/brands/artscase.webp" },
] as const;

export function BrandLogos() {
  return (
    <section className="theme-surface border-b border-ep-border bg-ep-bg py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-lg font-semibold tracking-tight text-ep-text sm:text-xl">
          Encontrá las mejores marcas
        </h2>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-10 sm:gap-x-10 lg:gap-x-14">
          {BRANDS.map((brand) => (
            <Link
              key={brand.name}
              href={brand.href}
              title={brand.name}
              aria-label={`Ver productos ${brand.name}`}
              className="group flex h-[88px] w-[132px] shrink-0 items-center justify-center rounded-2xl border-2 border-ep-green bg-white px-4 py-3 shadow-sm transition-all duration-300 hover:border-ep-green-bright hover:shadow-[0_0_16px_rgb(0_200_83_/_0.25)] sm:h-[94px] sm:w-[148px]"
            >
              <Image
                src={brand.image}
                alt={brand.name}
                width={128}
                height={72}
                className="max-h-[72px] w-auto max-w-[128px] object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
