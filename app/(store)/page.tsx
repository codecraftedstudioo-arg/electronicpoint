import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import {
  CategoryCTA,
  Features,
  TechGeeks,
} from "@/components/home/Features";
import { PromoBanners } from "@/components/home/PromoBanners";
import { BrandLogos } from "@/components/home/BrandLogos";
import { StoreGallery } from "@/components/home/StoreGallery";
import { ProductCarousel } from "@/components/product/ProductCarousel";
import { LOGO_URL } from "@/data/navigation";
import {
  getActiveBanners,
  getFeaturedProducts,
  getHeroContent,
  getSiteSettings,
} from "@/lib/products";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

export const revalidate = 120;

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getHeroContent();
  const title = "Electronic Point | Tecnología Premium";
  const description =
    hero.subtitle ||
    "iPhones usados, accesorios Apple y tecnología premium en Palermo, Buenos Aires.";

  return {
    title,
    description,
    alternates: {
      canonical: absoluteUrl("/"),
    },
    openGraph: {
      title,
      description,
      url: absoluteUrl("/"),
      siteName: SITE_NAME,
      locale: "es_AR",
      type: "website",
      images: [{ url: absoluteUrl(LOGO_URL) }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteUrl(LOGO_URL)],
    },
  };
}

export default async function HomePage() {
  const [featured, hero, banners, settings] = await Promise.all([
    getFeaturedProducts(12),
    getHeroContent(),
    getActiveBanners(),
    getSiteSettings(),
  ]);

  return (
    <>
      <Hero
        badge={hero.badge}
        title={hero.title}
        titleAccent={hero.titleAccent}
        subtitle={hero.subtitle}
        ctaPrimary={hero.ctaPrimary}
        ctaPrimaryUrl={hero.ctaPrimaryUrl}
        ctaSecondary={hero.ctaSecondary}
        ctaSecondaryUrl={hero.ctaSecondaryUrl}
      />

      <section className="theme-surface bg-ep-bg py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-sm uppercase tracking-wider text-ep-green">
                Oportunidades
              </p>
              <h2 className="mt-1 text-2xl font-bold text-ep-text sm:text-3xl">
                Oportunidades en iPhone
              </h2>
            </div>
          </div>
          <ProductCarousel products={featured} />
        </div>
      </section>

      <CategoryCTA />
      <PromoBanners banners={banners} />
      <Features />
      <BrandLogos />
      <TechGeeks whatsapp={settings.whatsapp} />
      <StoreGallery />
    </>
  );
}
