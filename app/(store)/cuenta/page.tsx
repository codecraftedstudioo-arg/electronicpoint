"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { formatPriceARS } from "@/lib/format";

type CustomerUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
};

type CustomerOrder = {
  orderNumber: string;
  total: number;
  status: string;
  createdAt: string;
};

export default function CuentaPage() {
  const [user, setUser] = useState<CustomerUser | null>(null);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/auth/customer/session")
      .then((res) => res.json())
      .then((data) => {
        setUser(data.user ?? null);
        if (data.user) {
          return fetch("/api/auth/customer/orders").then((res) => res.json());
        }
        return null;
      })
      .then((data) => {
        if (data?.orders) setOrders(data.orders);
      })
      .finally(() => setLoading(false));
  }, []);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());

    try {
      const endpoint =
        mode === "login" ? "/api/auth/customer/login" : "/api/auth/customer/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error");

      setUser(data.user);
      const ordersRes = await fetch("/api/auth/customer/orders");
      const ordersData = await ordersRes.json();
      setOrders(ordersData.orders ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setSubmitting(false);
    }
  };

  const logout = async () => {
    await fetch("/api/auth/customer/session", { method: "DELETE" });
    setUser(null);
    setOrders([]);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-ep-muted">Cargando...</div>
    );
  }

  if (user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-ep-text">Mi cuenta</h1>
            <p className="mt-2 text-ep-muted">{user.name} · {user.email}</p>
          </div>
          <Button type="button" variant="outline" onClick={logout}>
            Cerrar sesión
          </Button>
        </div>

        <section className="theme-surface mt-10 rounded-2xl border border-ep-border p-6">
          <h2 className="text-lg font-semibold text-ep-text">Mis pedidos</h2>
          {orders.length === 0 ? (
            <p className="mt-4 text-sm text-ep-muted">Todavía no tenés pedidos registrados.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {orders.map((order) => (
                <li
                  key={order.orderNumber}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ep-border px-4 py-3"
                >
                  <div>
                    <p className="font-mono text-sm text-ep-green">{order.orderNumber}</p>
                    <p className="text-xs text-ep-muted">
                      {new Date(order.createdAt).toLocaleDateString("es-AR")} · {order.status}
                    </p>
                  </div>
                  <p className="font-mono font-semibold text-ep-text">
                    {formatPriceARS(order.total)}
                  </p>
                  <Link
                    href={`/checkout/confirmacion/?order=${encodeURIComponent(order.orderNumber)}`}
                    className="text-sm text-ep-green hover:underline"
                  >
                    Ver detalle
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-bold text-ep-text">
        {mode === "login" ? "Iniciar sesión" : "Crear cuenta"}
      </h1>
      <p className="mt-2 text-sm text-ep-muted">
        Accedé a tu historial de pedidos y datos guardados.
      </p>

      <form onSubmit={onSubmit} className="theme-surface mt-8 space-y-4 rounded-2xl border border-ep-border p-6">
        {mode === "register" && (
          <div>
            <label htmlFor="name" className="text-sm text-ep-muted">
              Nombre
            </label>
            <input id="name" name="name" required className="ep-input mt-1 w-full px-4 py-2.5 text-sm" />
          </div>
        )}
        <div>
          <label htmlFor="email" className="text-sm text-ep-muted">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="ep-input mt-1 w-full px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="password" className="text-sm text-ep-muted">
            Contraseña
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            className="ep-input mt-1 w-full px-4 py-2.5 text-sm"
          />
        </div>
        {mode === "register" && (
          <div>
            <label htmlFor="phone" className="text-sm text-ep-muted">
              Teléfono (opcional)
            </label>
            <input id="phone" name="phone" className="ep-input mt-1 w-full px-4 py-2.5 text-sm" />
          </div>
        )}
        {error && <p className="text-sm text-ep-red">{error}</p>}
        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? "Procesando..." : mode === "login" ? "Entrar" : "Registrarme"}
        </Button>
      </form>

      <button
        type="button"
        className="mt-4 text-sm text-ep-green hover:underline"
        onClick={() => setMode(mode === "login" ? "register" : "login")}
      >
        {mode === "login" ? "¿No tenés cuenta? Registrate" : "¿Ya tenés cuenta? Iniciá sesión"}
      </button>
    </div>
  );
}
