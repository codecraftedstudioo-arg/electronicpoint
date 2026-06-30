"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  AdminButton,
  AdminCard,
  AdminCheckbox,
  AdminInput,
  AdminPageHeader,
  AdminTextarea,
  ConfirmDelete,
} from "@/components/admin/AdminUI";

type Banner = {
  id: string;
  title: string;
  subtitle: string;
  image: string | null;
  buttonText: string | null;
  buttonUrl: string | null;
  active: boolean;
};

const emptyBanner = {
  title: "",
  subtitle: "",
  image: "",
  buttonText: "",
  buttonUrl: "",
  active: true,
};

export default function AdminHeroPage() {
  const [hero, setHero] = useState({
    badge: "",
    title: "",
    titleAccent: "",
    subtitle: "",
    ctaPrimary: "",
    ctaPrimaryUrl: "",
    ctaSecondary: "",
    ctaSecondaryUrl: "",
    image: "",
  });
  const [banners, setBanners] = useState<Banner[]>([]);
  const [newBanner, setNewBanner] = useState(emptyBanner);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(emptyBanner);
  const [uploading, setUploading] = useState<string | null>(null);

  const loadBanners = () =>
    fetch("/api/admin/banners")
      .then((r) => r.json())
      .then(setBanners);

  useEffect(() => {
    fetch("/api/admin/hero")
      .then((r) => r.json())
      .then((h) => setHero({ ...h, image: h.image ?? "" }));
    loadBanners();
  }, []);

  const uploadImage = async (file: File, target: "hero" | "new" | string) => {
    setUploading(target);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(null);
    if (!data.url) return;

    if (target === "hero") {
      setHero((h) => ({ ...h, image: data.url }));
    } else if (target === "new") {
      setNewBanner((b) => ({ ...b, image: data.url }));
    } else {
      setEditForm((b) => ({ ...b, image: data.url }));
    }
  };

  const saveHero = async (e: FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/hero", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(hero),
    });
  };

  const addBanner = async (e: FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newBanner),
    });
    setNewBanner(emptyBanner);
    loadBanners();
  };

  const startEdit = (banner: Banner) => {
    setEditingId(banner.id);
    setEditForm({
      title: banner.title,
      subtitle: banner.subtitle,
      image: banner.image ?? "",
      buttonText: banner.buttonText ?? "",
      buttonUrl: banner.buttonUrl ?? "",
      active: banner.active,
    });
  };

  const saveBanner = async (id: string) => {
    await fetch(`/api/admin/banners/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    setEditingId(null);
    loadBanners();
  };

  const deleteBanner = async (id: string) => {
    await fetch(`/api/admin/banners/${id}`, { method: "DELETE" });
    loadBanners();
  };

  return (
    <div className="space-y-8">
      <AdminPageHeader title="Hero & Banners" description="Contenido principal de la home" />

      <form onSubmit={saveHero}>
        <AdminCard className="grid gap-4 sm:grid-cols-2">
          <AdminInput label="Badge" value={hero.badge} onChange={(e) => setHero({ ...hero, badge: e.target.value })} />
          <AdminInput label="Título" value={hero.title} onChange={(e) => setHero({ ...hero, title: e.target.value })} />
          <AdminInput label="Palabra destacada" value={hero.titleAccent} onChange={(e) => setHero({ ...hero, titleAccent: e.target.value })} />
          <AdminTextarea label="Subtítulo" className="sm:col-span-2" value={hero.subtitle} onChange={(e) => setHero({ ...hero, subtitle: e.target.value })} />
          <AdminInput label="Botón principal" value={hero.ctaPrimary} onChange={(e) => setHero({ ...hero, ctaPrimary: e.target.value })} />
          <AdminInput label="URL botón principal" value={hero.ctaPrimaryUrl} onChange={(e) => setHero({ ...hero, ctaPrimaryUrl: e.target.value })} />
          <AdminInput label="Botón secundario" value={hero.ctaSecondary} onChange={(e) => setHero({ ...hero, ctaSecondary: e.target.value })} />
          <AdminInput label="URL botón secundario" value={hero.ctaSecondaryUrl} onChange={(e) => setHero({ ...hero, ctaSecondaryUrl: e.target.value })} />
          <AdminInput label="Imagen hero (URL)" className="sm:col-span-2" value={hero.image} onChange={(e) => setHero({ ...hero, image: e.target.value })} />
          <label className="sm:col-span-2">
            <span className="text-sm text-ep-muted">Subir imagen hero</span>
            <input
              type="file"
              accept="image/*"
              className="mt-1 block text-sm"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadImage(f, "hero");
              }}
            />
            {uploading === "hero" && <span className="text-xs text-ep-muted"> Subiendo...</span>}
          </label>
        </AdminCard>
        <AdminButton type="submit" className="mt-4">Guardar hero</AdminButton>
      </form>

      <AdminCard>
        <h2 className="mb-4 font-semibold">Banners promocionales</h2>
        <form onSubmit={addBanner} className="mb-6 grid gap-4 sm:grid-cols-2">
          <AdminInput label="Título" value={newBanner.title} onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })} required />
          <AdminInput label="Subtítulo" value={newBanner.subtitle} onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })} />
          <AdminInput label="Imagen (URL)" value={newBanner.image} onChange={(e) => setNewBanner({ ...newBanner, image: e.target.value })} />
          <AdminInput label="Texto del botón" value={newBanner.buttonText} onChange={(e) => setNewBanner({ ...newBanner, buttonText: e.target.value })} />
          <AdminInput label="URL del botón" value={newBanner.buttonUrl} onChange={(e) => setNewBanner({ ...newBanner, buttonUrl: e.target.value })} />
          <label>
            <span className="text-sm text-ep-muted">Subir imagen</span>
            <input
              type="file"
              accept="image/*"
              className="mt-1 block text-sm"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadImage(f, "new");
              }}
            />
          </label>
          <AdminButton type="submit" className="self-end">Agregar banner</AdminButton>
        </form>

        <div className="space-y-4">
          {banners.map((b) => (
            <div key={b.id} className="rounded-lg border border-ep-border p-4">
              {editingId === b.id ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <AdminInput label="Título" value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} />
                  <AdminInput label="Subtítulo" value={editForm.subtitle} onChange={(e) => setEditForm({ ...editForm, subtitle: e.target.value })} />
                  <AdminInput label="Imagen (URL)" value={editForm.image} onChange={(e) => setEditForm({ ...editForm, image: e.target.value })} />
                  <AdminInput label="Texto del botón" value={editForm.buttonText} onChange={(e) => setEditForm({ ...editForm, buttonText: e.target.value })} />
                  <AdminInput label="URL del botón" value={editForm.buttonUrl} onChange={(e) => setEditForm({ ...editForm, buttonUrl: e.target.value })} />
                  <AdminCheckbox label="Activo" checked={editForm.active} onChange={(e) => setEditForm({ ...editForm, active: e.target.checked })} />
                  <label>
                    <span className="text-sm text-ep-muted">Subir imagen</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="mt-1 block text-sm"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadImage(f, b.id);
                      }}
                    />
                  </label>
                  <div className="flex gap-2 sm:col-span-2">
                    <AdminButton type="button" onClick={() => saveBanner(b.id)}>Guardar</AdminButton>
                    <AdminButton type="button" variant="ghost" onClick={() => setEditingId(null)}>Cancelar</AdminButton>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">{b.title}</p>
                    <p className="text-sm text-ep-muted">{b.subtitle}</p>
                    <p className="text-xs text-ep-muted">
                      {b.active ? "Activo" : "Inactivo"}
                      {b.buttonText ? ` · ${b.buttonText}` : ""}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <AdminButton type="button" variant="ghost" onClick={() => startEdit(b)}>Editar</AdminButton>
                    <ConfirmDelete onConfirm={() => deleteBanner(b.id)} />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </AdminCard>
    </div>
  );
}
