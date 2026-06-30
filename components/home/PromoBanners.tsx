import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

type Banner = {
  id: string;
  title: string;
  subtitle: string;
  image: string | null;
  buttonText: string | null;
  buttonUrl: string | null;
};

export function PromoBanners({ banners }: { banners: Banner[] }) {
  if (banners.length === 0) return null;

  return (
    <section className="theme-surface bg-ep-bg py-12">
      <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:px-8">
        {banners.map((banner) => (
          <div
            key={banner.id}
            className="theme-surface relative flex min-h-[180px] overflow-hidden rounded-2xl border border-ep-border bg-ep-surface shadow-ep-card sm:min-h-[200px]"
          >
            <div className="relative z-10 flex flex-col justify-center p-8">
              <h2 className="text-2xl font-bold text-ep-text">{banner.title}</h2>
              {banner.subtitle && (
                <p className="mt-2 text-sm text-ep-muted">{banner.subtitle}</p>
              )}
              {banner.buttonText && banner.buttonUrl && (
                <Button href={banner.buttonUrl} className="mt-4 w-fit">
                  {banner.buttonText}
                </Button>
              )}
            </div>
            {banner.image && (
              <div className="absolute inset-y-0 right-0 w-[58%] sm:w-[52%]">
                <Image
                  src={banner.image}
                  alt={banner.title}
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 640px) 58vw, 300px"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-ep-surface via-ep-surface/80 to-transparent" />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
