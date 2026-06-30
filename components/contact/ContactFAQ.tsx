"use client";

import { useState } from "react";
import { CONTACT_FAQS } from "@/lib/contact-content";

export function ContactFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="mt-16 border-t border-ep-border pt-12">
      <div className="mb-8 text-center">
        <p className="text-sm uppercase tracking-wider text-ep-green">Ayuda</p>
        <h2 className="mt-1 text-2xl font-bold text-ep-text sm:text-3xl">
          Preguntas frecuentes
        </h2>
      </div>

      <div className="mx-auto max-w-3xl space-y-2">
        {CONTACT_FAQS.map((faq, index) => {
          const open = openIndex === index;
          return (
            <div
              key={faq.question}
              className="theme-surface overflow-hidden rounded-xl border border-ep-border bg-ep-surface"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(open ? null : index)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-ep-hover"
                aria-expanded={open}
              >
                <span className="font-medium text-ep-text">{faq.question}</span>
                <span
                  className={`shrink-0 text-ep-muted transition-transform ${open ? "rotate-180" : ""}`}
                >
                  ▾
                </span>
              </button>
              {open && (
                <div className="border-t border-ep-border px-5 py-4 text-sm leading-relaxed text-ep-muted">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
