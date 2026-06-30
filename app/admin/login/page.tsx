"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: form.get("username"),
        password: form.get("password"),
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Error al iniciar sesión");
      setLoading(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ep-bg px-4">
      <div className="w-full max-w-md rounded-2xl border border-ep-border bg-ep-surface p-8 shadow-ep-card">
        <p className="text-sm uppercase tracking-wider text-ep-green">Admin</p>
        <h1 className="mt-2 text-2xl font-bold text-ep-text">Iniciar sesión</h1>
        <p className="mt-2 text-sm text-ep-muted">
          Panel de administración de Electronic Point
        </p>

        <form className="mt-8 space-y-4" onSubmit={onSubmit}>
          <label className="block text-sm">
            <span className="text-ep-muted">Usuario</span>
            <input
              name="username"
              required
              autoComplete="username"
              className="ep-input mt-1 w-full px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            <span className="text-ep-muted">Contraseña</span>
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="ep-input mt-1 w-full px-3 py-2"
            />
          </label>
          {error && <p className="text-sm text-ep-red">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-ep-green py-2.5 text-sm font-semibold text-ep-on-green hover:bg-ep-green-bright disabled:opacity-50"
          >
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>
      </div>
    </div>
  );
}
