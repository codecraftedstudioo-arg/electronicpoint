import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "¿Cómo Llegar?",
  description: "Electronic Point — Costa Rica 5509, Palermo, Buenos Aires.",
};

export default function ComoLlegarPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold text-ep-text">¿Cómo Llegar?</h1>
      <p className="mt-4 text-lg text-ep-muted">
        Visitanos en Costa Rica 5509, Palermo
      </p>

      <div className="mt-8 overflow-hidden rounded-2xl border border-ep-border">
        <iframe
          title="Ubicación Electronic Point"
          src="https://maps.google.com/maps?q=Costa+Rica+5509,+Palermo,+Buenos+Aires&t=&z=15&ie=UTF8&iwloc=&output=embed"
          className="h-[400px] w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </div>
  );
}
