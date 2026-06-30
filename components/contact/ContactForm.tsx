"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  CONTACT_SUBJECTS,
  getSubjectLabel,
  type ContactSubject,
} from "@/lib/contact-content";

type ContactFormProps = {
  defaultSubject?: ContactSubject;
};

export function ContactForm({ defaultSubject = "otro" }: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState<ContactSubject>(defaultSubject);
  const [message, setMessage] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          subject,
          message,
          orderNumber,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al enviar");

      setSuccess(true);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
      setOrderNumber("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar la consulta");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="theme-surface rounded-2xl border border-ep-green/30 bg-ep-green/5 p-8 text-center shadow-ep-card">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ep-green/20 text-2xl text-ep-green">
          ✓
        </div>
        <h2 className="mt-4 text-xl font-semibold text-ep-text">¡Consulta enviada!</h2>
        <p className="mt-2 text-sm text-ep-muted">
          Recibimos tu mensaje sobre{" "}
          <span className="text-ep-text">{getSubjectLabel(subject)}</span>. Te
          responderemos a la brevedad por email
          {phone ? " o teléfono" : ""}.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-6"
          onClick={() => setSuccess(false)}
        >
          Enviar otra consulta
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="theme-surface space-y-4 rounded-2xl border border-ep-border bg-ep-surface p-6 shadow-ep-card sm:p-8"
    >
      <div>
        <h2 className="text-lg font-semibold text-ep-text">Escribinos</h2>
        <p className="mt-1 text-sm text-ep-muted">
          Completá el formulario y te respondemos en menos de 24 horas.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="contact-name" className="text-sm text-ep-muted">
            Nombre *
          </label>
          <input
            id="contact-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="ep-input mt-1 w-full px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="text-sm text-ep-muted">
            Email *
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="ep-input mt-1 w-full px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="contact-phone" className="text-sm text-ep-muted">
            Teléfono
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="ep-input mt-1 w-full px-4 py-2.5 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contact-subject" className="text-sm text-ep-muted">
            Motivo *
          </label>
          <select
            id="contact-subject"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value as ContactSubject)}
            className="ep-input mt-1 w-full px-4 py-2.5 text-sm"
          >
            {CONTACT_SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        {(subject === "pedido" || orderNumber) && (
          <div className="sm:col-span-2">
            <label htmlFor="contact-order" className="text-sm text-ep-muted">
              Nº de pedido (opcional)
            </label>
            <input
              id="contact-order"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="EP-20250624-XXXX"
              className="ep-input mt-1 w-full px-4 py-2.5 text-sm"
            />
          </div>
        )}
        <div className="sm:col-span-2">
          <label htmlFor="contact-message" className="text-sm text-ep-muted">
            Mensaje *
          </label>
          <textarea
            id="contact-message"
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Contanos en qué podemos ayudarte..."
            className="ep-input mt-1 w-full px-4 py-2.5 text-sm"
          />
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-ep-red/30 bg-ep-red/10 px-4 py-3 text-sm text-ep-red">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full sm:w-auto" disabled={submitting}>
        {submitting ? "Enviando..." : "Enviar consulta"}
      </Button>
    </form>
  );
}
