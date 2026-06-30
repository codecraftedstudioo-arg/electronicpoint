"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { formatPriceARS } from "@/lib/format";
import type { SearchResultGroup } from "@/lib/product-search";

const DEBOUNCE_MS = 300;
const MIN_LENGTH = 2;

type SearchResponse = {
  query: string;
  groups: SearchResultGroup[];
};

type PanelPosition = {
  top: number;
  left: number;
  width: number;
};

export function GlobalSearch({ className = "" }: { className?: string }) {
  const listboxId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [groups, setGroups] = useState<SearchResultGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [panelPos, setPanelPos] = useState<PanelPosition | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePanelPosition = useCallback(() => {
    const input = inputRef.current;
    if (!input) return;

    const rect = input.getBoundingClientRect();
    const width = Math.max(rect.width, 288);

    setPanelPos({
      top: rect.bottom + 8,
      left: Math.min(rect.left, window.innerWidth - width - 16),
      width,
    });
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (debouncedQuery.length < MIN_LENGTH) {
      setGroups([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error("search failed");
        return res.json() as Promise<SearchResponse>;
      })
      .then((data) => {
        setGroups(data.groups);
        setOpen(true);
        updatePanelPosition();
      })
      .catch((err) => {
        if (err?.name !== "AbortError") setGroups([]);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [debouncedQuery, updatePanelPosition]);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (rootRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      close();
    }

    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [close]);

  useEffect(() => {
    if (!open) return;

    updatePanelPosition();
    window.addEventListener("resize", updatePanelPosition);
    window.addEventListener("scroll", updatePanelPosition, true);

    return () => {
      window.removeEventListener("resize", updatePanelPosition);
      window.removeEventListener("scroll", updatePanelPosition, true);
    };
  }, [open, updatePanelPosition, groups, loading]);

  const resultCount = groups.reduce((sum, group) => sum + group.items.length, 0);
  const showPanel = open && query.trim().length >= MIN_LENGTH && panelPos;

  const panel =
    showPanel && mounted ? (
      <div
        ref={panelRef}
        id={listboxId}
        role="listbox"
        style={{
          position: "fixed",
          top: panelPos.top,
          left: panelPos.left,
          width: panelPos.width,
        }}
        className="z-[200] max-h-[min(70vh,28rem)] overflow-y-auto rounded-xl border border-nav-border bg-nav-elevated p-2 shadow-[0_12px_40px_rgb(0_0_0_0.55)]"
      >
        {loading ? (
          <p className="px-3 py-4 text-sm text-nav-muted">Buscando...</p>
        ) : resultCount === 0 ? (
          <p className="px-3 py-4 text-sm text-nav-muted">
            No encontramos productos para &ldquo;{query.trim()}&rdquo;
          </p>
        ) : (
          <div className="space-y-3">
            <p className="px-2 text-[10px] uppercase tracking-wider text-nav-muted">
              {resultCount} resultado{resultCount === 1 ? "" : "s"}
            </p>
            {groups.map((group) => (
              <div key={group.categorySlug}>
                <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-nav-muted">
                  {group.categoryTitle}
                </p>
                <ul className="space-y-0.5">
                  {group.items.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={item.url}
                        role="option"
                        onClick={() => {
                          setQuery("");
                          setDebouncedQuery("");
                          setGroups([]);
                          close();
                        }}
                        className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-nav-hover"
                      >
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-ep-media">
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt=""
                              fill
                              className="object-cover"
                              sizes="40px"
                            />
                          ) : (
                            <span className="flex h-full items-center justify-center text-[10px] text-nav-muted">
                              —
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm text-nav-text">{item.name}</p>
                          <p className="font-mono text-xs text-ep-green">
                            {formatPriceARS(item.price)}
                            {!item.inStock && (
                              <span className="ml-2 text-ep-red">Sin stock</span>
                            )}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    ) : null;

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <label className="sr-only" htmlFor={`${listboxId}-input`}>
        Buscar productos
      </label>
      <div className="relative">
        <svg
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-nav-muted"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-4.35-4.35M10 18a8 8 0 100-16 8 8 0 000 16z"
          />
        </svg>
        <input
          ref={inputRef}
          id={`${listboxId}-input`}
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            updatePanelPosition();
          }}
          onFocus={() => {
            updatePanelPosition();
            if (query.trim().length >= MIN_LENGTH) setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              close();
              event.currentTarget.blur();
            }
          }}
          placeholder="Buscar..."
          autoComplete="off"
          role="combobox"
          aria-expanded={Boolean(showPanel)}
          aria-controls={showPanel ? listboxId : undefined}
          className="w-full rounded-lg border border-nav-border bg-nav-surface py-2 pl-9 pr-3 text-sm text-nav-text placeholder:text-nav-muted focus:border-ep-green/50 focus:outline-none focus:ring-2 focus:ring-ep-green/20"
        />
      </div>

      {mounted && panel ? createPortal(panel, document.body) : null}
    </div>
  );
}
