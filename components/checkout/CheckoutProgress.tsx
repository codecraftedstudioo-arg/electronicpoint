"use client";

import { useCheckout } from "@/context/CheckoutContext";

export function CheckoutProgress() {
  const { stepIndex, steps, goToStep } = useCheckout();

  return (
    <nav aria-label="Progreso del checkout" className="mb-10">
      <ol className="flex items-center justify-between gap-1 sm:gap-2">
        {steps.map((s, i) => {
          const done = i < stepIndex;
          const active = i === stepIndex;
          const clickable = i < stepIndex;

          return (
            <li key={s.id} className="flex flex-1 flex-col items-center">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && goToStep(s.id)}
                className={`flex w-full flex-col items-center gap-1.5 transition-colors ${
                  clickable ? "cursor-pointer" : "cursor-default"
                }`}
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors sm:h-9 sm:w-9 sm:text-sm ${
                    active
                      ? "bg-ep-green text-ep-on-green"
                      : done
                        ? "bg-ep-green/20 text-ep-green"
                        : "border border-ep-border bg-ep-surface text-ep-muted"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </span>
                <span
                  className={`hidden text-center text-[10px] font-medium sm:block sm:text-xs ${
                    active ? "text-ep-green" : done ? "text-ep-text" : "text-ep-muted"
                  }`}
                >
                  {s.label}
                </span>
              </button>
              {i < steps.length - 1 && (
                <div
                  className={`absolute hidden h-0.5 sm:block ${done ? "bg-ep-green" : "bg-ep-border"}`}
                  aria-hidden
                />
              )}
            </li>
          );
        })}
      </ol>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-ep-border">
        <div
          className="h-full rounded-full bg-ep-green transition-all duration-300"
          style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }}
        />
      </div>
      <p className="mt-2 text-center text-sm text-ep-muted sm:hidden">
        Paso {stepIndex + 1} de {steps.length}: {steps[stepIndex].label}
      </p>
    </nav>
  );
}
