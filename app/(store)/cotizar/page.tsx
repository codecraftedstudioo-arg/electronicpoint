import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { TradeInWizard } from "@/components/cotizar/TradeInWizard";
import { getSiteSettings } from "@/lib/products";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Cotizar iPhone",
  description: "Cotizá tu iPhone usado en minutos con Electronic Point.",
};

export default async function CotizarPage() {
  const settings = await getSiteSettings();
  const waUrl = `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent("Hola! Quiero cotizar mi iPhone")}`;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="text-sm uppercase tracking-wider text-ep-green">Plan Canje</p>
      <h1 className="mt-2 text-3xl font-bold text-ep-text sm:text-4xl">
        Cotizá tu iPhone al mejor precio
      </h1>
      <p className="mt-4 text-lg text-ep-muted">
        Respondé unas preguntas y obtené una estimación al instante. El valor
        final se confirma en el local al revisar el equipo.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          { value: "+8.000", label: "Clientes" },
          { value: "4.9★", label: "Google Reviews" },
          { value: "24hs", label: "Pago inmediato" },
        ].map((s) => (
          <div
            key={s.label}
            className="theme-surface rounded-xl border border-ep-border bg-ep-surface p-4 text-center shadow-ep-card"
          >
            <p className="font-mono text-xl font-bold text-ep-green">{s.value}</p>
            <p className="text-sm text-ep-muted">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="theme-surface mt-10 space-y-4 rounded-2xl border border-ep-border bg-ep-surface p-6 shadow-ep-card">
        <h2 className="font-semibold text-ep-text">¿Cómo funciona?</h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-ep-muted">
          <li>Contactanos por WhatsApp con el modelo y estado de tu iPhone.</li>
          <li>Te damos una cotización estimada en minutos.</li>
          <li>Visitás el local en Palermo para confirmar el precio final.</li>
          <li>Pago inmediato en efectivo o transferencia.</li>
        </ol>
      </div>

      <TradeInWizard whatsapp={settings.whatsapp} />

      <div className="mt-8 flex flex-wrap gap-3">
        <Button href={waUrl} external>
          Cotizar por WhatsApp
        </Button>
        <Button href="/como-llegar/" variant="outline">
          ¿Cómo llegar?
        </Button>
      </div>
    </div>
  );
}
