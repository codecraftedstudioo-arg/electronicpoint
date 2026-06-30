"use client";

import { ReactNode } from "react";

type Props = {
  title: string;
  description?: string;
  children?: ReactNode;
  actions?: ReactNode;
};

export function AdminPageHeader({ title, description, children, actions }: Props) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-ep-text">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-ep-muted">{description}</p>
        )}
      </div>
      {actions}
      {children}
    </div>
  );
}

export function AdminCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-ep-border bg-ep-surface p-6 shadow-ep-card ${className}`}
    >
      {children}
    </div>
  );
}

export function AdminInput({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block text-sm">
      <span className="text-ep-muted">{label}</span>
      <input
        {...props}
        className={`ep-input mt-1 w-full px-3 py-2 text-sm ${props.className ?? ""}`}
      />
    </label>
  );
}

export function AdminTextarea({
  label,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="block text-sm">
      <span className="text-ep-muted">{label}</span>
      <textarea
        {...props}
        className={`ep-input mt-1 w-full px-3 py-2 text-sm ${props.className ?? ""}`}
      />
    </label>
  );
}

export function AdminSelect({
  label,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="text-ep-muted">{label}</span>
      <select
        {...props}
        className={`ep-input mt-1 w-full px-3 py-2 text-sm ${props.className ?? ""}`}
      >
        {children}
      </select>
    </label>
  );
}

export function AdminCheckbox({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="flex items-center gap-2 text-sm text-ep-text">
      <input type="checkbox" className="accent-ep-green" {...props} />
      {label}
    </label>
  );
}

export function AdminButton({
  children,
  variant = "primary",
  size = "default",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "danger" | "ghost" | "secondary";
  size?: "default" | "sm" | "icon";
}) {
  const styles = {
    primary: "bg-ep-green text-ep-on-green hover:bg-ep-green-bright",
    danger: "bg-ep-red text-white hover:opacity-90",
    secondary:
      "border border-ep-border bg-ep-elevated text-ep-text hover:border-ep-green/40 hover:bg-ep-hover",
    ghost:
      "border border-ep-border bg-transparent text-ep-muted hover:bg-ep-hover hover:text-ep-text",
  };

  const sizes = {
    default: "px-4 py-2 text-sm",
    sm: "px-3 py-1.5 text-xs",
    icon: "h-9 w-9 p-0 text-base",
  };

  return (
    <button
      {...props}
      className={`inline-flex shrink-0 items-center justify-center rounded-lg font-semibold transition-colors disabled:opacity-50 ${styles[variant]} ${sizes[size]} ${props.className ?? ""}`}
    >
      {children}
    </button>
  );
}

export function AdminRowActions({ children }: { children: ReactNode }) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
      {children}
    </div>
  );
}

export function AdminProductThumb({
  src,
  name,
  size = "md",
}: {
  src?: string | null;
  name: string;
  size?: "sm" | "md";
}) {
  const sizeClass = size === "sm" ? "h-10 w-10" : "h-14 w-14";

  return (
    <div
      className={`${sizeClass} shrink-0 overflow-hidden rounded-lg border border-ep-border bg-ep-bg`}
    >
      {src ? (
        <img src={src} alt={name} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center px-1 text-center text-[10px] leading-tight text-ep-muted">
          Sin imagen
        </div>
      )}
    </div>
  );
}

export function ConfirmDelete({
  onConfirm,
  label = "Eliminar",
  size = "default",
}: {
  onConfirm: () => void;
  label?: string;
  size?: "default" | "sm";
}) {
  return (
    <AdminButton
      type="button"
      variant="danger"
      size={size === "sm" ? "sm" : "default"}
      onClick={() => {
        if (window.confirm("¿Estás seguro? Esta acción no se puede deshacer.")) {
          onConfirm();
        }
      }}
    >
      {label}
    </AdminButton>
  );
}
