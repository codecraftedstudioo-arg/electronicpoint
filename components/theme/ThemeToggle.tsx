"use client";

import { useTheme } from "@/context/ThemeContext";

function MoonIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function SunIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

type ThemeToggleProps = {
  /** Use dark navbar palette (fixed, ignores page theme) */
  variant?: "default" | "navbar";
};

export function ThemeToggle({ variant = "default" }: ThemeToggleProps) {
  const { theme, toggleTheme, mounted } = useTheme();
  const isLight = theme === "light";
  const isNavbar = variant === "navbar";

  const trackBorder = isNavbar ? "border-nav-border" : "border-ep-border";
  const trackBg = isNavbar ? "bg-nav-surface" : "bg-ep-section";
  const mutedColor = isNavbar ? "text-nav-muted" : "text-ep-muted";
  const textColor = isNavbar ? "text-nav-text" : "text-ep-text";
  const thumbBg = isNavbar ? "bg-nav-thumb" : "bg-ep-thumb";
  const thumbBorder = isNavbar ? "border-nav-border/50" : "border-ep-border/50";

  if (!mounted) {
    return (
      <div
        className={`h-8 w-[3.25rem] shrink-0 rounded-full border ${trackBorder} ${trackBg}`}
        aria-hidden
      />
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isLight}
      aria-label={isLight ? "Activar modo oscuro" : "Activar modo claro"}
      onClick={toggleTheme}
      className={`group relative inline-flex h-8 w-[3.25rem] shrink-0 cursor-pointer items-center rounded-full border ${trackBorder} ${trackBg} p-0.5 transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ep-green`}
    >
      <span className="pointer-events-none absolute inset-0 flex items-center justify-between px-1.5">
        <MoonIcon
          className={`h-3.5 w-3.5 transition-opacity duration-300 ${
            isLight ? `opacity-35 ${mutedColor}` : `opacity-100 ${textColor}`
          }`}
        />
        <SunIcon
          className={`h-3.5 w-3.5 transition-opacity duration-300 ${
            isLight ? "opacity-100 text-ep-green" : `opacity-35 ${mutedColor}`
          }`}
        />
      </span>

      <span
        className={`pointer-events-none relative z-10 h-6 w-6 rounded-full border ${thumbBorder} ${thumbBg} transition-transform duration-300 ease-out will-change-transform ${
          isLight ? "translate-x-[1.25rem]" : "translate-x-0"
        }`}
        style={{
          boxShadow: isNavbar
            ? "0 2px 8px rgb(0 0 0 / 0.35)"
            : "var(--ep-shadow-thumb)",
        }}
      />
    </button>
  );
}
