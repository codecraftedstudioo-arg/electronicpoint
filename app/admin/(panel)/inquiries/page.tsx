"use client";

import { useEffect, useState } from "react";
import { AdminCard, AdminPageHeader } from "@/components/admin/AdminUI";
import { getSubjectLabel } from "@/lib/contact-content";

type Inquiry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  orderNumber: string;
  read: boolean;
  createdAt: string;
};

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [filterUnread, setFilterUnread] = useState(false);

  const load = () => {
    const url = filterUnread
      ? "/api/admin/contact-inquiries?unread=1"
      : "/api/admin/contact-inquiries";
    fetch(url)
      .then((r) => r.json())
      .then(setInquiries);
  };

  useEffect(() => {
    load();
  }, [filterUnread]);

  const toggleRead = async (id: string, read: boolean) => {
    await fetch("/api/admin/contact-inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, read }),
    });
    load();
  };

  return (
    <div>
      <AdminPageHeader
        title="Consultas"
        description="Mensajes recibidos desde el formulario de contacto"
      />

      <div className="mb-6">
        <label className="flex items-center gap-2 text-sm text-ep-muted">
          <input
            type="checkbox"
            checked={filterUnread}
            onChange={(e) => setFilterUnread(e.target.checked)}
          />
          Solo sin leer
        </label>
      </div>

      <div className="space-y-4">
        {inquiries.map((inquiry) => (
          <AdminCard
            key={inquiry.id}
            className={`space-y-3 ${!inquiry.read ? "border-ep-green/40" : ""}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-ep-text">
                  {inquiry.name}
                  {!inquiry.read && (
                    <span className="ml-2 rounded-full bg-ep-green/15 px-2 py-0.5 text-xs text-ep-green">
                      Nuevo
                    </span>
                  )}
                </p>
                <p className="text-sm text-ep-muted">
                  {inquiry.email}
                  {inquiry.phone ? ` · ${inquiry.phone}` : ""}
                </p>
              </div>
              <p className="text-xs text-ep-muted">
                {new Date(inquiry.createdAt).toLocaleString("es-AR")}
              </p>
            </div>

            <p className="text-sm">
              <span className="text-ep-muted">Motivo: </span>
              {getSubjectLabel(inquiry.subject)}
              {inquiry.orderNumber && (
                <span className="text-ep-muted"> · Pedido {inquiry.orderNumber}</span>
              )}
            </p>

            <p className="whitespace-pre-wrap text-sm text-ep-text">{inquiry.message}</p>

            <button
              type="button"
              onClick={() => toggleRead(inquiry.id, !inquiry.read)}
              className="text-sm text-ep-green hover:underline"
            >
              {inquiry.read ? "Marcar como no leída" : "Marcar como leída"}
            </button>
          </AdminCard>
        ))}

        {inquiries.length === 0 && (
          <p className="py-12 text-center text-ep-muted">No hay consultas</p>
        )}
      </div>
    </div>
  );
}
