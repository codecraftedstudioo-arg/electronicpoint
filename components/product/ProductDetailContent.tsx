"use client";

import { useState, type ReactNode } from "react";

type Tab = "description" | "specifications";

type ProductDetailContentProps = {
  description?: string;
  specifications?: string;
};

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-ep-text">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function MarkdownBlock({ content }: { content: string }) {
  const blocks = content.split(/\n\n+/).filter((b) => b.trim());

  return (
    <div className="space-y-4 text-sm leading-relaxed text-ep-muted sm:text-base">
      {blocks.map((block, index) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith("## ")) {
          return (
            <h3
              key={index}
              className="text-base font-semibold text-ep-text sm:text-lg"
            >
              {trimmed.replace(/^##\s+/, "")}
            </h3>
          );
        }

        const lines = trimmed.split("\n");
        const isList = lines.every(
          (line) => line.trim().startsWith("- ") || line.trim() === "",
        );

        if (isList && lines.some((l) => l.trim().startsWith("- "))) {
          return (
            <ul key={index} className="list-disc space-y-2 pl-5">
              {lines
                .filter((line) => line.trim().startsWith("- "))
                .map((line, li) => (
                  <li key={li}>{renderInline(line.replace(/^-\s+/, ""))}</li>
                ))}
            </ul>
          );
        }

        return (
          <p key={index}>{renderInline(trimmed.replace(/\n/g, " "))}</p>
        );
      })}
    </div>
  );
}

export function ProductDetailContent({
  description,
  specifications,
}: ProductDetailContentProps) {
  const desc = description?.trim() ?? "";
  const specs = specifications?.trim() ?? "";
  const hasDesc = desc.length > 0;
  const hasSpecs = specs.length > 0;

  if (!hasDesc && !hasSpecs) return null;

  const [active, setActive] = useState<Tab>(
    hasDesc ? "description" : "specifications",
  );

  const showTabs = hasDesc && hasSpecs;

  return (
    <section className="mt-12 border-t border-ep-border pt-10">
      {showTabs ? (
        <div className="mb-6 flex gap-2 border-b border-ep-border">
          <button
            type="button"
            onClick={() => setActive("description")}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
              active === "description"
                ? "border-ep-green text-ep-green"
                : "border-transparent text-ep-muted hover:text-ep-text"
            }`}
          >
            Descripción
          </button>
          <button
            type="button"
            onClick={() => setActive("specifications")}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
              active === "specifications"
                ? "border-ep-green text-ep-green"
                : "border-transparent text-ep-muted hover:text-ep-text"
            }`}
          >
            Especificaciones
          </button>
        </div>
      ) : (
        <h2 className="mb-6 text-lg font-semibold text-ep-text">
          {hasDesc ? "Descripción" : "Especificaciones"}
        </h2>
      )}

      <div className="theme-surface rounded-2xl border border-ep-border bg-ep-surface p-6 shadow-ep-card sm:p-8">
        {(!showTabs || active === "description") && hasDesc && (
          <MarkdownBlock content={desc} />
        )}
        {(!showTabs || active === "specifications") && hasSpecs && (
          <MarkdownBlock content={specs} />
        )}
      </div>
    </section>
  );
}
