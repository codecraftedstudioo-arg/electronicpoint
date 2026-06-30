"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { NAVIGATION, LOGO_URL } from "@/data/navigation";
import { SubcategoryCount } from "@/components/catalog/SubcategoryCount";
import { GlobalSearch } from "@/components/layout/GlobalSearch";
import type { NavItem } from "@/lib/types";
import { useCart } from "@/context/CartContext";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

const navLinkClass =
  "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg px-2 py-2 text-center text-xs transition-colors hover:bg-nav-hover hover:text-nav-text lg:px-2.5 xl:px-3 xl:text-sm text-nav-muted";

const actionButtonClass =
  "relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-nav-border bg-nav-surface text-nav-text transition-colors hover:border-ep-green/40 hover:bg-nav-hover";

type NavbarProps = {
  navigation: NavItem[];
};

function mobileSectionId(label: string): string {
  return `mobile-section-${label.replace(/[^a-zA-Z0-9]+/g, "-").toLowerCase()}`;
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
      className={`shrink-0 text-nav-muted transition-transform duration-300 ease-out ${
        expanded ? "rotate-180" : "rotate-0"
      }`}
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function CartIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M3 3h2l.4 2M7 13h10l3-8H6.4M7 13L5.4 5M7 13l-1.5 6M17 13l1.5 6M9 19.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm8 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3z"
      />
    </svg>
  );
}

export function Navbar({ navigation }: NavbarProps) {
  const { itemCount, openCart } = useCart();
  const headerRef = useRef<HTMLElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [menuTop, setMenuTop] = useState(64);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [expandedMobileSections, setExpandedMobileSections] = useState<Record<string, boolean>>(
    {},
  );

  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false);
  }, []);

  const toggleMobileSection = useCallback((label: string) => {
    setExpandedMobileSections((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  }, []);

  const updateMenuTop = useCallback(() => {
    const header = headerRef.current;
    if (!header) return;
    setMenuTop(header.getBoundingClientRect().bottom);
  }, []);

  useEffect(() => {
    setMenuMounted(true);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    updateMenuTop();
    window.addEventListener("resize", updateMenuTop);

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      window.removeEventListener("resize", updateMenuTop);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [mobileOpen, updateMenuTop]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 overflow-visible border-b border-nav-border bg-nav-bg/95 text-nav-text backdrop-blur-md"
    >
      <div className="relative mx-auto grid h-16 max-w-7xl grid-cols-[minmax(0,auto)_minmax(0,1fr)_auto] items-center gap-3 px-4 sm:gap-4 sm:px-6 lg:gap-5 lg:px-8">
        <Link
          href="/"
          className="relative z-10 flex min-w-0 shrink-0 items-center"
        >
          <Image
            src={LOGO_URL}
            alt="Electronic Point"
            width={120}
            height={40}
            className="h-8 w-auto sm:h-9"
            priority
          />
        </Link>

        <nav
          className="hidden min-w-0 items-center justify-center lg:flex"
          aria-label="Principal"
        >
          <div className="flex max-w-full items-center gap-0.5 overflow-x-auto [scrollbar-width:none] xl:gap-1 [&::-webkit-scrollbar]:hidden">
            {navigation.map((item) =>
              item.children ? (
                <div
                  key={item.label}
                  className="relative shrink-0"
                  onMouseEnter={() => setOpenDropdown(item.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <Link href={item.href} className={navLinkClass}>
                    {item.label}
                  </Link>
                  {openDropdown === item.label && (
                    <div className="absolute left-1/2 top-full z-50 min-w-[240px] -translate-x-1/2 rounded-xl border border-nav-border bg-nav-elevated p-2 pt-3 shadow-[0_8px_32px_rgb(0_0_0_0.45)]">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="flex items-center justify-between gap-6 rounded-lg px-3 py-2 text-sm text-nav-muted transition-colors hover:bg-nav-hover hover:text-nav-text"
                        >
                          <span>{child.label}</span>
                          {child.count != null && (
                            <SubcategoryCount count={child.count} />
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : item.external ? (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${navLinkClass} text-ep-green hover:bg-ep-green/10`}
                >
                  {item.label}
                </a>
              ) : (
                <Link key={item.label} href={item.href} className={navLinkClass}>
                  {item.label}
                </Link>
              ),
            )}
          </div>
        </nav>

        <div className="relative z-10 flex min-w-0 shrink-0 items-center justify-end gap-2 sm:gap-2.5 md:gap-3">
          <GlobalSearch className="hidden w-32 md:block lg:w-36 xl:w-44 2xl:w-52" />

          <ThemeToggle variant="navbar" />

          <button
            type="button"
            onClick={openCart}
            className={`${actionButtonClass} px-2.5 py-2 sm:px-3`}
            aria-label={`Carrito de compras${itemCount > 0 ? `, ${itemCount} artículos` : ""}`}
          >
            <CartIcon />
            <span className="hidden text-sm xl:inline">Carrito</span>
            {itemCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ep-green px-1 text-[10px] font-bold text-ep-on-green">
                {itemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            className={`${actionButtonClass} p-2 lg:hidden`}
            onClick={() => {
              if (!mobileOpen) updateMenuTop();
              setMobileOpen((open) => !open);
            }}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
          >
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen &&
        menuMounted &&
        createPortal(
          <div
            id="mobile-nav-panel"
            className="fixed inset-x-0 bottom-0 z-[45] flex flex-col border-t border-nav-border bg-nav-section lg:hidden"
            style={{ top: menuTop, height: `calc(100dvh - ${menuTop}px)` }}
          >
            <div className="shrink-0 px-4 pt-5 sm:px-6">
              <GlobalSearch className="w-full" />
            </div>

            <nav
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 [-webkit-overflow-scrolling:touch]"
              aria-label="Móvil"
            >
              <div className="flex flex-col gap-0.5 pb-8">
                {navigation.map((item) => {
                  const isExpanded = Boolean(expandedMobileSections[item.label]);

                  if (item.children) {
                    return (
                      <div key={item.label}>
                        <button
                          type="button"
                          className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-nav-text transition-colors hover:bg-nav-hover"
                          aria-expanded={isExpanded}
                          aria-controls={mobileSectionId(item.label)}
                          onClick={() => toggleMobileSection(item.label)}
                        >
                          <span>{item.label}</span>
                          <ChevronIcon expanded={isExpanded} />
                        </button>

                        <div
                          id={mobileSectionId(item.label)}
                          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                            isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                          }`}
                        >
                          <div className="min-h-0 overflow-hidden">
                            <div className="ml-3 space-y-0.5 border-l border-nav-border pl-3 pt-0.5">
                              {item.children.map((child) => (
                                <Link
                                  key={child.href}
                                  href={child.href}
                                  className="flex items-center justify-between gap-4 rounded-md py-2 pl-1 pr-2 text-sm text-nav-muted transition-colors hover:bg-nav-hover hover:text-nav-text"
                                  onClick={closeMobileMenu}
                                >
                                  <span>{child.label}</span>
                                  {child.count != null && (
                                    <SubcategoryCount count={child.count} />
                                  )}
                                </Link>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  if (item.external) {
                    return (
                      <a
                        key={item.label}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block rounded-lg px-3 py-2.5 text-sm text-ep-green transition-colors hover:bg-nav-hover"
                        onClick={closeMobileMenu}
                      >
                        {item.label}
                      </a>
                    );
                  }

                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      className="block rounded-lg px-3 py-2.5 text-sm font-medium text-nav-text transition-colors hover:bg-nav-hover"
                      onClick={closeMobileMenu}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </nav>
          </div>,
          document.body,
        )}
    </header>
  );
}
