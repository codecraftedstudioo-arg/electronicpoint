"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ACCESORIOS_SUBCATEGORIES } from "@/lib/accesorios-catalog";
import {
  AdminButton,
  AdminCard,
  AdminCheckbox,
  AdminInput,
  AdminSelect,
  AdminTextarea,
  ConfirmDelete,
} from "@/components/admin/AdminUI";

type Category = { id: string; title: string; slug: string };

type ProductFormData = {
  id?: string;
  slug: string;
  name: string;
  description: string;
  specifications: string;
  price: number | null;
  compareAtPrice: number | null;
  discount: number;
  inStock: boolean;
  stock: number;
  freeShipping: boolean;
  battery: number | null;
  brand: string;
  featured: boolean;
  active: boolean;
  subcategory: string;
  categoryId: string;
  images: string[];
};

const empty: ProductFormData = {
  slug: "",
  name: "",
  description: "",
  specifications: "",
  price: null,
  compareAtPrice: null,
  discount: 0,
  inStock: true,
  stock: 10,
  freeShipping: false,
  battery: null,
  brand: "",
  featured: false,
  active: true,
  subcategory: "",
  categoryId: "",
  images: [],
};

export function ProductForm({ productId }: { productId?: string }) {
  const router = useRouter();
  const [form, setForm] = useState<ProductFormData>(empty);
  const [categories, setCategories] = useState<Category[]>([]);
  const [imageUrl, setImageUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then(setCategories);

    if (productId) {
      fetch(`/api/admin/products/${productId}`)
        .then((r) => r.json())
        .then((p) => {
          setForm({
            id: p.id,
            slug: p.slug,
            name: p.name,
            description: p.description ?? "",
            specifications: p.specifications ?? "",
            price: p.price,
            compareAtPrice: p.compareAtPrice,
            discount: p.discount,
            inStock: p.inStock,
            stock: p.stock,
            freeShipping: p.freeShipping,
            battery: p.battery,
            brand: p.brand ?? "",
            featured: p.featured,
            active: p.active,
            subcategory: p.subcategory ?? "",
            categoryId: p.categoryId,
            images: p.images?.map((i: { url: string }) => i.url) ?? [],
          });
        });
    }
  }, [productId]);

  const set = <K extends keyof ProductFormData>(key: K, value: ProductFormData[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const uploadFile = async (file: File) => {
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);
    if (data.url) set("images", [...form.images, data.url]);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.categoryId) {
      alert("Seleccioná una categoría");
      return;
    }
    setSaving(true);

    const url = productId
      ? `/api/admin/products/${productId}`
      : "/api/admin/products";
    const method = productId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setSaving(false);
    if (res.ok) {
      router.push("/admin/products");
      router.refresh();
    }
  };

  const onDelete = async () => {
    if (!productId) return;
    await fetch(`/api/admin/products/${productId}`, { method: "DELETE" });
    router.push("/admin/products");
    router.refresh();
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <AdminCard className="space-y-4">
          <AdminInput
            label="Nombre"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            required
          />
          <AdminInput
            label="Slug (URL)"
            value={form.slug}
            onChange={(e) => set("slug", e.target.value)}
            placeholder="auto si está vacío al crear"
          />
          <AdminTextarea
            label="Descripción"
            rows={4}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />
          <AdminTextarea
            label="Especificaciones"
            rows={4}
            value={form.specifications}
            onChange={(e) => set("specifications", e.target.value)}
          />
        </AdminCard>

        <AdminCard className="space-y-4">
          <AdminSelect
            label="Categoría"
            value={form.categoryId}
            onChange={(e) => set("categoryId", e.target.value)}
            required
          >
            <option value="">Seleccionar...</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </AdminSelect>
          <AdminSelect
            label="Subcategoría (Accesorios)"
            value={form.subcategory}
            onChange={(e) => set("subcategory", e.target.value)}
          >
            <option value="">Sin subcategoría</option>
            {ACCESORIOS_SUBCATEGORIES.filter((s) => s.filter.type === "heuristic").map(
              (s) => {
                const sub =
                  s.filter.type === "heuristic"
                    ? (s.filter.subcategory ?? s.slug)
                    : s.slug;
                return (
                  <option key={s.slug} value={sub}>
                    {s.title}
                  </option>
                );
              },
            )}
          </AdminSelect>
          <AdminInput
            label="Marca"
            value={form.brand}
            onChange={(e) => set("brand", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-4">
            <AdminInput
              label="Precio"
              type="number"
              value={form.price ?? ""}
              onChange={(e) =>
                set("price", e.target.value ? Number(e.target.value) : null)
              }
            />
            <AdminInput
              label="Precio anterior"
              type="number"
              value={form.compareAtPrice ?? ""}
              onChange={(e) =>
                set(
                  "compareAtPrice",
                  e.target.value ? Number(e.target.value) : null,
                )
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <AdminInput
              label="Stock"
              type="number"
              value={form.stock}
              onChange={(e) => set("stock", Number(e.target.value))}
            />
            <AdminInput
              label="Batería % (iPhones)"
              type="number"
              value={form.battery ?? ""}
              onChange={(e) =>
                set("battery", e.target.value ? Number(e.target.value) : null)
              }
            />
          </div>
          <div className="flex flex-wrap gap-4">
            <AdminCheckbox
              label="En stock"
              checked={form.inStock}
              onChange={(e) => set("inStock", e.target.checked)}
            />
            <AdminCheckbox
              label="Activo"
              checked={form.active}
              onChange={(e) => set("active", e.target.checked)}
            />
            <AdminCheckbox
              label="Destacado"
              checked={form.featured}
              onChange={(e) => set("featured", e.target.checked)}
            />
            <AdminCheckbox
              label="Envío gratis"
              checked={form.freeShipping}
              onChange={(e) => set("freeShipping", e.target.checked)}
            />
          </div>
        </AdminCard>
      </div>

      <AdminCard>
        <h3 className="mb-4 font-semibold text-ep-text">Imágenes</h3>
        <div className="mb-4 flex flex-wrap gap-3">
          {form.images.map((url, i) => (
            <div key={url} className="relative">
              <img src={url} alt="" className="h-20 w-20 rounded-lg object-cover" />
              <button
                type="button"
                className="absolute -right-1 -top-1 rounded-full bg-ep-red px-1.5 text-xs text-white"
                onClick={() =>
                  set(
                    "images",
                    form.images.filter((_, j) => j !== i),
                  )
                }
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <AdminInput
            label="URL de imagen"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="flex-1"
          />
          <AdminButton
            type="button"
            className="mt-6"
            onClick={() => {
              if (imageUrl) {
                set("images", [...form.images, imageUrl]);
                setImageUrl("");
              }
            }}
          >
            Agregar URL
          </AdminButton>
          <label className="mt-6 cursor-pointer">
            <span className="inline-block rounded-lg border border-ep-border px-4 py-2 text-sm hover:bg-ep-hover">
              {uploading ? "Subiendo..." : "Subir archivo"}
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadFile(f);
              }}
            />
          </label>
        </div>
      </AdminCard>

      <div className="flex flex-wrap gap-3">
        <AdminButton type="submit" disabled={saving}>
          {saving ? "Guardando..." : "Guardar producto"}
        </AdminButton>
        {productId && <ConfirmDelete onConfirm={onDelete} />}
      </div>
    </form>
  );
}
