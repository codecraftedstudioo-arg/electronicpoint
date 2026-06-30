"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  AdminButton,
  AdminCard,
  AdminInput,
  AdminPageHeader,
  AdminTextarea,
  ConfirmDelete,
} from "@/components/admin/AdminUI";

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    whatsapp: "",
    phone: "",
    email: "",
    address: "",
    hours: "",
    instagram: "",
    paymentMethods: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then(setForm);
  }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
  };

  return (
    <div>
      <AdminPageHeader title="Configuración" description="Datos de contacto y tienda" />
      <form onSubmit={onSubmit}>
        <AdminCard className="grid gap-4 sm:grid-cols-2">
          <AdminInput label="WhatsApp" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
          <AdminInput label="Teléfono" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <AdminInput label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <AdminInput label="Instagram URL" value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} />
          <AdminTextarea label="Dirección" className="sm:col-span-2" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <AdminTextarea label="Horarios" className="sm:col-span-2" value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} />
          <AdminTextarea label="Métodos de pago" className="sm:col-span-2" value={form.paymentMethods} onChange={(e) => setForm({ ...form, paymentMethods: e.target.value })} />
        </AdminCard>
        <AdminButton type="submit" className="mt-6" disabled={saving}>
          {saving ? "Guardando..." : "Guardar configuración"}
        </AdminButton>
      </form>
    </div>
  );
}
