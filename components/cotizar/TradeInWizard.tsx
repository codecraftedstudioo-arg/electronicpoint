"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";

const MODELS = [
  "iPhone 11",
  "iPhone 12",
  "iPhone 13",
  "iPhone 14",
  "iPhone 15",
  "iPhone 16",
  "Otro modelo",
];

const STORAGE = ["64 GB", "128 GB", "256 GB", "512 GB", "1 TB"];

const CONDITIONS = [
  { id: "excellent", label: "Excelente", factor: 1 },
  { id: "good", label: "Bueno", factor: 0.92 },
  { id: "fair", label: "Regular", factor: 0.82 },
];

const BASE_ESTIMATES: Record<string, number> = {
  "iPhone 11": 180000,
  "iPhone 12": 240000,
  "iPhone 13": 320000,
  "iPhone 14": 420000,
  "iPhone 15": 580000,
  "iPhone 16": 720000,
  "Otro modelo": 200000,
};

type TradeInWizardProps = {
  whatsapp: string;
};

export function TradeInWizard({ whatsapp }: TradeInWizardProps) {
  const [step, setStep] = useState(0);
  const [model, setModel] = useState("");
  const [storage, setStorage] = useState("");
  const [battery, setBattery] = useState(85);
  const [condition, setCondition] = useState("good");

  const estimate = useMemo(() => {
    const base = BASE_ESTIMATES[model] ?? 0;
    if (!base) return 0;
    const storageBoost =
      storage === "256 GB" ? 1.08 : storage === "512 GB" ? 1.15 : storage === "1 TB" ? 1.22 : 1;
    const batteryFactor = battery >= 90 ? 1.05 : battery >= 80 ? 1 : battery >= 70 ? 0.92 : 0.85;
    const conditionFactor =
      CONDITIONS.find((item) => item.id === condition)?.factor ?? 1;
    return Math.round(base * storageBoost * batteryFactor * conditionFactor);
  }, [model, storage, battery, condition]);

  const waMessage = encodeURIComponent(
    `Hola! Quiero cotizar mi iPhone.\nModelo: ${model || "-"}\nAlmacenamiento: ${storage || "-"}\nBatería: ${battery}%\nEstado: ${CONDITIONS.find((c) => c.id === condition)?.label}\nEstimación web: $${estimate.toLocaleString("es-AR")}`,
  );

  return (
    <div className="theme-surface mt-10 rounded-2xl border border-ep-border bg-ep-surface p-6 shadow-ep-card">
      <div className="mb-6 flex gap-2">
        {["Modelo", "Detalles", "Estimación"].map((label, index) => (
          <div
            key={label}
            className={`flex-1 rounded-lg px-3 py-2 text-center text-xs font-medium ${
              step === index
                ? "bg-ep-green/15 text-ep-green"
                : step > index
                  ? "bg-ep-section text-ep-text"
                  : "bg-ep-section text-ep-muted"
            }`}
          >
            {label}
          </div>
        ))}
      </div>

      {step === 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-ep-text">¿Qué iPhone tenés?</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {MODELS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setModel(item)}
                className={`rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                  model === item
                    ? "border-ep-green bg-ep-green/10 text-ep-text"
                    : "border-ep-border hover:border-ep-green/40"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-sm text-ep-muted">Almacenamiento</p>
            <div className="flex flex-wrap gap-2">
              {STORAGE.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setStorage(item)}
                  className={`rounded-lg border px-3 py-2 text-sm ${
                    storage === item
                      ? "border-ep-green bg-ep-green/10"
                      : "border-ep-border hover:border-ep-green/40"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="battery" className="text-sm text-ep-muted">
              Salud de batería: {battery}%
            </label>
            <input
              id="battery"
              type="range"
              min={60}
              max={100}
              value={battery}
              onChange={(e) => setBattery(Number(e.target.value))}
              className="mt-2 w-full accent-ep-green"
            />
          </div>

          <div>
            <p className="mb-2 text-sm text-ep-muted">Estado general</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {CONDITIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCondition(item.id)}
                  className={`rounded-lg border px-3 py-2 text-sm ${
                    condition === item.id
                      ? "border-ep-green bg-ep-green/10"
                      : "border-ep-border hover:border-ep-green/40"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="text-center">
          <p className="text-sm uppercase tracking-wider text-ep-muted">Estimación orientativa</p>
          <p className="mt-2 font-mono text-4xl font-bold text-ep-green">
            $ {estimate.toLocaleString("es-AR")}
          </p>
          <p className="mt-3 text-sm text-ep-muted">
            Valor final sujeto a revisión física en el local.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button href={`https://wa.me/${whatsapp}?text=${waMessage}`} external>
              Enviar cotización por WhatsApp
            </Button>
          </div>
        </div>
      )}

      <div className="mt-8 flex justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => setStep((current) => Math.max(0, current - 1))}
          disabled={step === 0}
        >
          Anterior
        </Button>
        {step < 2 ? (
          <Button
            type="button"
            onClick={() => setStep((current) => current + 1)}
            disabled={
              (step === 0 && !model) ||
              (step === 1 && (!storage || !condition))
            }
          >
            Siguiente
          </Button>
        ) : (
          <Button type="button" variant="outline" onClick={() => setStep(0)}>
            Nueva cotización
          </Button>
        )}
      </div>
    </div>
  );
}
