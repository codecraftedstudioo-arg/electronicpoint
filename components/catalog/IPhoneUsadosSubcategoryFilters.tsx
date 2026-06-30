"use client";

import Link from "next/link";
import { useState } from "react";
import type { IPhoneUsadosSubcategoryDef } from "@/lib/iphone-usados-catalog";
import { SubcategoryCount } from "@/components/catalog/SubcategoryCount";

type IPhoneUsadosSubcategoryFiltersProps = {
  subcategories: IPhoneUsadosSubcategoryDef[];
  activeSlug?: string;
  productCounts: Record<string, number>;
  basePath?: string;
};

function rowClass(active: boolean) {
  return `flex items-center justify-between gap-4 rounded-lg px-4 py-3 text-sm transition-colors ${
    active
      ? "bg-ep-green/10 font-medium text-ep-green"
      : "text-ep-text hover:bg-ep-hover"
  }`;
}

function ChevronIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden
      className={`shrink-0 text-ep-muted transition-transform duration-300 ease-out ${
        expanded ? "rotate-180" : "rotate-0"
      }`}
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  );
}

export function IPhoneUsadosSubcategoryFilters({
  subcategories,
  activeSlug,
  productCounts,
  basePath = "/iphone-usados",
}: IPhoneUsadosSubcategoryFiltersProps) {
  const [open, setOpen] = useState(false);
  const activeSub = activeSlug
    ? subcategories.find((sub) => sub.slug === activeSlug)
    : undefined;

  return (
    <div className="mb-8">
      <button
        type="button"
        className="theme-surface flex w-full items-center justify-between gap-4 rounded-xl border border-ep-border bg-ep-surface px-4 py-3 text-left shadow-ep-card transition-colors hover:bg-ep-hover"
        onClick={() => setOpen((expanded) => !expanded)}
        aria-expanded={open}
        aria-controls="iphone-usados-model-filters"
      >
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-ep-muted">
            Filtrar por modelo
          </p>
          {activeSub ? (
            <p className="mt-0.5 truncate text-sm font-medium text-ep-green">
              {activeSub.title}
            </p>
          ) : (
            <p className="mt-0.5 text-sm text-ep-text">Ver todos los modelos</p>
          )}
        </div>
        <ChevronIcon expanded={open} />
      </button>

      <div
        id="iphone-usados-model-filters"
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <nav
            className="theme-surface mt-2 divide-y divide-ep-border overflow-hidden rounded-xl border border-ep-border bg-ep-surface shadow-ep-card"
            aria-label="Subcategorías de iPhone usados"
          >
            {subcategories.map((sub) => {
              const count = productCounts[sub.slug] ?? 0;
              const active = activeSlug === sub.slug;
              return (
                <Link
                  key={sub.slug}
                  href={`${basePath}/${sub.slug}/`}
                  className={rowClass(active)}
                >
                  <span>{sub.title}</span>
                  <SubcategoryCount count={count} />
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
