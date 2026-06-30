"use client";

import { formatChange } from "@/lib/format";

type TickerItem = {
  label: string;
  price: string;
  change: number;
};

export function PriceTicker({ items }: { items: TickerItem[] }) {
  const doubled = [...items, ...items];

  return (
    <div className="theme-surface border-b border-ep-border bg-ep-section">
      <div className="overflow-hidden py-2">
        <div className="animate-ticker flex w-max gap-8 whitespace-nowrap px-4">
          {doubled.map((item, i) => (
            <span
              key={`${item.label}-${i}`}
              className="inline-flex items-center gap-2 text-xs text-ep-muted"
            >
              <span className="font-medium text-ep-text">{item.label}</span>
              <span className="font-mono text-ep-text">{item.price}</span>
              <span
                className={
                  item.change >= 0 ? "text-ep-green" : "text-ep-red"
                }
              >
                {formatChange(item.change)}
              </span>
              <span className="text-ep-border">|</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
