import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export function Features() {
  return (
    <section className="theme-surface border-b border-ep-border bg-ep-section">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:grid-cols-3 sm:px-6 lg:px-8">
        {[
          {
            title: "3 y 6 cuotas",
            desc: "sin interés",
            icon: "◈",
          },
          {
            title: "Envío gratis",
            desc: "con compra mayor a $120.000",
            icon: "◇",
          },
          {
            title: "Garantía",
            desc: "3 meses en iPhones usados",
            icon: "◎",
          },
        ].map((f) => (
          <div
            key={f.title}
            className="theme-surface rounded-2xl border border-ep-card-border bg-ep-card p-6 text-center shadow-ep-card-premium transition-all duration-300 hover:border-ep-green/40 hover:shadow-[0_4px_12px_rgb(0_0_0_0.08),0_12px_36px_rgb(0_0_0_0.1)]"
          >
            <span className="text-2xl text-ep-green">{f.icon}</span>
            <h3 className="mt-3 font-semibold text-ep-text">{f.title}</h3>
            <p className="mt-1 text-sm text-ep-muted">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function CategoryCTA() {
  return (
    <section className="theme-surface bg-ep-bg py-16">
      <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:px-8">
        <Link
          href="/accesorios1/"
          className="theme-surface group relative flex min-h-[180px] overflow-hidden rounded-2xl border border-ep-border bg-ep-surface shadow-ep-card transition-all hover:border-ep-green/40 sm:min-h-[200px]"
        >
          <div className="relative z-10 flex flex-col justify-center p-8">
            <p className="text-sm uppercase tracking-wider text-ep-muted">
              Categoría
            </p>
            <h2 className="mt-2 text-2xl font-bold text-ep-text group-hover:text-ep-green">
              Accesorios
            </h2>
            <p className="mt-2 text-sm text-ep-muted">VER PRODUCTOS →</p>
          </div>
          <div className="absolute inset-y-0 right-0 w-[58%] overflow-hidden sm:w-[52%]">
            <div className="relative h-full w-full transition-transform duration-500 group-hover:scale-105">
              <Image
                src="/images/category-accesorios.png"
                alt="Accesorios para iPhone"
                fill
                className="object-cover object-center"
                sizes="(max-width: 640px) 58vw, 300px"
              />
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-2/5 bg-gradient-to-r from-ep-surface/90 via-ep-surface/25 to-transparent" />
          </div>
        </Link>
        <Link
          href="/iphone-usados/"
          className="theme-surface group relative flex min-h-[180px] overflow-hidden rounded-2xl border border-ep-border bg-ep-surface shadow-ep-card transition-all hover:border-ep-green/40 sm:min-h-[200px]"
        >
          <div className="relative z-10 flex flex-col justify-center p-8">
            <p className="text-sm uppercase tracking-wider text-ep-muted">
              Categoría
            </p>
            <h2 className="mt-2 text-2xl font-bold text-ep-text group-hover:text-ep-green">
              iPhones
            </h2>
            <p className="mt-2 text-sm text-ep-muted">VER IPHONES →</p>
          </div>
          <div className="absolute inset-y-0 right-0 w-[58%] overflow-hidden sm:w-[52%]">
            <div className="relative h-full w-full transition-transform duration-500 group-hover:scale-105">
              <Image
                src="/images/category-iphones.png"
                alt="iPhones usados"
                fill
                className="object-cover object-center"
                sizes="(max-width: 640px) 58vw, 300px"
              />
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-2/5 bg-gradient-to-r from-ep-surface/90 via-ep-surface/25 to-transparent" />
          </div>
        </Link>
      </div>
    </section>
  );
}

export function TechGeeks({ whatsapp }: { whatsapp: string }) {
  return (
    <section className="theme-surface border-y border-ep-border bg-ep-section py-20 text-center">
      <h2 className="text-3xl font-bold text-ep-text sm:text-4xl">
        We are <span className="text-ep-green">tech geeks</span>.
      </h2>
      <p className="mt-2 text-xl text-ep-muted">Period.</p>
      <Button
        href={`https://wa.me/${whatsapp}`}
        external
        variant="outline"
        className="mt-8"
      >
        Contactanos por WhatsApp
      </Button>
    </section>
  );
}
