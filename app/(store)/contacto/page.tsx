import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { ContactFAQ } from "@/components/contact/ContactFAQ";
import {
  ContactChannels,
  ContactCTA,
  ContactJsonLd,
  ContactLocation,
  ContactTrustStats,
} from "@/components/contact/ContactSections";
import { getSiteSettings } from "@/lib/products";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Contactá a Electronic Point en Palermo, Buenos Aires. WhatsApp, teléfono, email y formulario de consultas.",
  alternates: {
    canonical: absoluteUrl("/contacto/"),
  },
  openGraph: {
    title: "Contacto | Electronic Point",
    description: "Estamos en Costa Rica 5509, Palermo. Escribinos por WhatsApp o completá el formulario.",
    url: absoluteUrl("/contacto/"),
  },
};

export default async function ContactoPage({
  searchParams,
}: {
  searchParams: Promise<{ arrepentimiento?: string }>;
}) {
  const settings = await getSiteSettings();
  const { arrepentimiento } = await searchParams;
  const showArrepentimiento = arrepentimiento === "1";

  return (
    <>
      <ContactJsonLd settings={settings} />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {showArrepentimiento && (
          <div className="mb-8 rounded-xl border border-ep-border bg-ep-surface p-5 text-sm text-ep-muted">
            <p className="font-semibold text-ep-text">Botón de arrepentimiento</p>
            <p className="mt-2">
              Si compraste a distancia y querés revocar la compra dentro del plazo legal, completá
              el formulario indicando tu nº de pedido o escribinos por WhatsApp. Te guiaremos en el
              proceso.
            </p>
          </div>
        )}

        <header className="max-w-2xl">
          <p className="text-sm uppercase tracking-wider text-ep-green">Atención al cliente</p>
          <h1 className="mt-2 text-3xl font-bold text-ep-text sm:text-4xl">
            Estamos para ayudarte
          </h1>
          <p className="mt-4 text-lg text-ep-muted">
            Consultas sobre productos, envíos, cotizaciones o tu pedido. Respondemos por WhatsApp,
            teléfono, email o el formulario de abajo.
          </p>
        </header>

        <ContactTrustStats />
        <ContactChannels settings={settings} />

        <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:items-start">
          <ContactForm />
          <ContactLocation settings={settings} />
        </div>

        <ContactFAQ />
        <ContactCTA settings={settings} />

        <p className="mt-10 text-center text-xs text-ep-muted">
          <a
            href="/contacto/?arrepentimiento=1"
            className="hover:text-ep-green hover:underline"
          >
            Botón de arrepentimiento
          </a>
          {" · "}
          Ley de Defensa del Consumidor · AR
        </p>
      </div>
    </>
  );
}
