import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { absoluteUrl } from "@/lib/site";
import {
  buildWhatsAppUrl,
  CONTACT_SUBJECTS,
  STORE_IMAGE,
  STORE_MAP_EMBED,
  STORE_MAP_LINK,
} from "@/lib/contact-content";

type Settings = {
  whatsapp: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  instagram: string;
  paymentMethods: string;
};

function ChannelIcon({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ep-green/15 text-ep-green">
      {children}
    </span>
  );
}

export function ContactChannels({ settings }: { settings: Settings }) {
  const phoneHref = `tel:${settings.phone.replace(/\s/g, "")}`;
  const waGeneral = buildWhatsAppUrl(
    settings.whatsapp,
    "Hola! Quiero hacer una consulta desde la web de Electronic Point.",
  );

  return (
    <>
      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        <a
          href={waGeneral}
          target="_blank"
          rel="noopener noreferrer"
          className="theme-surface group flex items-center gap-4 rounded-2xl border border-ep-border bg-ep-surface p-5 shadow-ep-card transition-all hover:border-ep-green/40"
        >
          <ChannelIcon>
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden>
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.532 5.855L0 24l6.335-1.662A11.95 11.95 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.82a9.78 9.78 0 01-4.978-1.357l-.357-.212-3.76.987 1.004-3.668-.233-.375A9.78 9.78 0 012.18 12C2.18 6.57 6.57 2.18 12 2.18S21.82 6.57 21.82 12 17.43 21.82 12 21.82z" />
            </svg>
          </ChannelIcon>
          <div>
            <p className="font-semibold text-ep-text group-hover:text-ep-green">WhatsApp</p>
            <p className="text-sm text-ep-muted">Respuesta rápida</p>
          </div>
        </a>

        <a
          href={phoneHref}
          className="theme-surface group flex items-center gap-4 rounded-2xl border border-ep-border bg-ep-surface p-5 shadow-ep-card transition-all hover:border-ep-green/40"
        >
          <ChannelIcon>
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-none stroke-current stroke-2" aria-hidden>
              <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
            </svg>
          </ChannelIcon>
          <div>
            <p className="font-semibold text-ep-text group-hover:text-ep-green">{settings.phone}</p>
            <p className="text-sm text-ep-muted">Llamanos</p>
          </div>
        </a>

        <a
          href={`mailto:${settings.email}`}
          className="theme-surface group flex items-center gap-4 rounded-2xl border border-ep-border bg-ep-surface p-5 shadow-ep-card transition-all hover:border-ep-green/40"
        >
          <ChannelIcon>
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-none stroke-current stroke-2" aria-hidden>
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <path d="M22 6l-10 7L2 6" />
            </svg>
          </ChannelIcon>
          <div className="min-w-0">
            <p className="truncate font-semibold text-ep-text group-hover:text-ep-green">
              {settings.email}
            </p>
            <p className="text-sm text-ep-muted">Email</p>
          </div>
        </a>
      </section>

      <section className="mt-8">
        <p className="mb-3 text-sm font-medium text-ep-muted">Acceso rápido</p>
        <div className="flex flex-wrap gap-2">
          {CONTACT_SUBJECTS.map((s) => (
            <a
              key={s.id}
              href={buildWhatsAppUrl(settings.whatsapp, s.waText)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-ep-border bg-ep-surface px-4 py-2 text-sm text-ep-text transition-colors hover:border-ep-green/50 hover:text-ep-green"
            >
              {s.label}
            </a>
          ))}
          <Link
            href="/cotizar/"
            className="rounded-full border border-ep-green/30 bg-ep-green/10 px-4 py-2 text-sm font-medium text-ep-green transition-colors hover:bg-ep-green/20"
          >
            Cotizar online →
          </Link>
        </div>
      </section>
    </>
  );
}

export function ContactLocation({ settings }: { settings: Settings }) {
  return (
    <div className="space-y-4">
      <div className="theme-surface overflow-hidden rounded-2xl border border-ep-border bg-ep-surface shadow-ep-card">
        <div className="relative aspect-[16/10] w-full bg-ep-media">
          <Image
            src={STORE_IMAGE.src}
            alt={STORE_IMAGE.alt}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
        <div className="p-5">
          <h2 className="font-semibold text-ep-text">Visitá el local</h2>
          <p className="mt-2 text-sm text-ep-muted">{settings.address}</p>
          <p className="mt-1 text-sm text-ep-green">{settings.hours}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button href="/como-llegar/" variant="outline" className="text-xs">
              Cómo llegar
            </Button>
            <Button href={STORE_MAP_LINK} external variant="outline" className="text-xs">
              Google Maps
            </Button>
            <Button
              href={settings.instagram}
              external
              variant="outline"
              className="text-xs"
            >
              Instagram
            </Button>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-ep-border">
        <iframe
          title="Ubicación Electronic Point"
          src={STORE_MAP_EMBED}
          className="h-56 w-full border-0 sm:h-64"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </div>
  );
}

export function ContactTrustStats() {
  const stats = [
    { value: "+8.000", label: "Clientes atendidos" },
    { value: "4.9★", label: "Google Reviews" },
    { value: "<24hs", label: "Tiempo de respuesta" },
    { value: "3 meses", label: "Garantía en usados" },
  ];

  return (
    <section className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      {stats.map((s) => (
        <div
          key={s.label}
          className="theme-surface rounded-xl border border-ep-border bg-ep-surface p-4 text-center shadow-ep-card"
        >
          <p className="font-mono text-lg font-bold text-ep-green sm:text-xl">{s.value}</p>
          <p className="mt-1 text-xs text-ep-muted sm:text-sm">{s.label}</p>
        </div>
      ))}
    </section>
  );
}

export function ContactCTA({ settings }: { settings: Settings }) {
  const waUrl = buildWhatsAppUrl(
    settings.whatsapp,
    "Hola! Quiero contactarme con Electronic Point.",
  );

  return (
    <section className="theme-surface mt-16 rounded-2xl border border-ep-green/20 bg-ep-green/5 p-8 text-center sm:p-10">
      <h2 className="text-xl font-bold text-ep-text sm:text-2xl">
        ¿Listo para hablar con nosotros?
      </h2>
      <p className="mx-auto mt-2 max-w-lg text-sm text-ep-muted sm:text-base">
        {settings.paymentMethods}. Estamos en Palermo para ayudarte con tu próxima compra o
        cotización.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button href={waUrl} external>
          Escribir por WhatsApp
        </Button>
        <Button href="/cotizar/" variant="outline">
          Cotizar mi iPhone
        </Button>
      </div>
    </section>
  );
}

export function ContactJsonLd({ settings }: { settings: Settings }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "ElectronicsStore",
    name: "Electronic Point",
    image: absoluteUrl(STORE_IMAGE.src),
    url: absoluteUrl("/contacto/"),
    telephone: settings.phone.replace(/\s/g, ""),
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Costa Rica 5509",
      addressLocality: "Palermo",
      addressRegion: "CABA",
      addressCountry: "AR",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "10:00",
        closes: "19:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "10:00",
        closes: "14:00",
      },
    ],
    sameAs: [settings.instagram],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
