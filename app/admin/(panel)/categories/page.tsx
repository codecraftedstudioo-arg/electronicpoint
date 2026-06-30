"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  AdminButton,
  AdminCard,
  AdminInput,
  AdminPageHeader,
  AdminRowActions,
  AdminSelect,
  AdminTextarea,
  ConfirmDelete,
} from "@/components/admin/AdminUI";
import { ACCESORIOS_SUB_DB_SLUG } from "@/lib/accesorios-catalog";

type Category = {
  id: string;
  slug: string;
  title: string;
  description: string;
  sortOrder: number;
  parentId: string | null;
  children?: Category[];
  _count?: { products: number };
};

function publicSubPath(slug: string): string {
  const entry = Object.entries(ACCESORIOS_SUB_DB_SLUG).find(([, db]) => db === slug);
  return entry ? entry[0] : slug;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [parentId, setParentId] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ title: "", description: "" });

  const load = () =>
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then(setCategories);

  useEffect(() => {
    load();
  }, []);

  const roots = useMemo(
    () => categories.filter((c) => !c.parentId).sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const childrenByParent = useMemo(() => {
    const map = new Map<string, Category[]>();
    for (const c of categories) {
      if (!c.parentId) continue;
      const list = map.get(c.parentId) ?? [];
      list.push(c);
      map.set(c.parentId, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return map;
  }, [categories]);

  const onCreate = async (e: FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        parentId: parentId || null,
      }),
    });
    setTitle("");
    setDescription("");
    setParentId("");
    load();
  };

  const startEdit = (category: Category) => {
    setEditingId(category.id);
    setEditForm({ title: category.title, description: category.description });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({ title: "", description: "" });
  };

  const saveEdit = async (id: string) => {
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    if (res.ok) {
      cancelEdit();
      load();
    }
  };

  const onDelete = async (id: string) => {
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error ?? "No se pudo eliminar");
      return;
    }
    load();
  };

  const renderCategory = (c: Category, depth = 0) => {
    const children = childrenByParent.get(c.id) ?? [];
    const pathLabel = c.parentId
      ? `/accesorios1/${publicSubPath(c.slug)}/`
      : `/${c.slug}/`;

    return (
      <div key={c.id}>
        <div
          className="rounded-lg border border-ep-border p-4"
          style={{ marginLeft: depth * 20 }}
        >
          {editingId === c.id ? (
            <div className="space-y-4">
              <AdminInput
                label="Título"
                value={editForm.title}
                onChange={(e) =>
                  setEditForm({ ...editForm, title: e.target.value })
                }
              />
              <AdminTextarea
                label="Descripción"
                value={editForm.description}
                onChange={(e) =>
                  setEditForm({ ...editForm, description: e.target.value })
                }
                rows={2}
              />
              <div className="flex gap-2">
                <AdminButton type="button" onClick={() => saveEdit(c.id)}>
                  Guardar
                </AdminButton>
                <AdminButton type="button" variant="ghost" onClick={cancelEdit}>
                  Cancelar
                </AdminButton>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ep-text">
                  {depth > 0 && (
                    <span className="mr-2 text-ep-muted">↳</span>
                  )}
                  {c.title}
                </p>
                <p className="text-sm text-ep-muted">{c.description}</p>
                <p className="mt-1 text-xs text-ep-muted">
                  {pathLabel} · {c._count?.products ?? 0} productos directos
                  {c.parentId ? " · subcategoría de Accesorios" : " · categoría principal"}
                </p>
              </div>
              <AdminRowActions>
                <AdminButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => startEdit(c)}
                >
                  Editar
                </AdminButton>
                {!c.parentId && (
                  <ConfirmDelete size="sm" onConfirm={() => onDelete(c.id)} />
                )}
              </AdminRowActions>
            </div>
          )}
        </div>
        {children.length > 0 && (
          <div className="mt-2 space-y-2">
            {children.map((child) => renderCategory(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      <AdminPageHeader
        title="Categorías"
        description="Estructura del catálogo. Las subcategorías de Accesorios se sincronizan desde lib/accesorios-catalog.ts"
      />

      <AdminCard className="mb-8">
        <h2 className="mb-4 font-semibold">Nueva categoría</h2>
        <form onSubmit={onCreate} className="flex flex-wrap gap-4">
          <AdminInput
            label="Título"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="min-w-[200px] flex-1"
          />
          <AdminTextarea
            label="Descripción"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="min-w-[200px] flex-1"
          />
          <AdminSelect
            label="Categoría padre (opcional)"
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="min-w-[200px]"
          >
            <option value="">Ninguna (raíz)</option>
            {roots.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </AdminSelect>
          <AdminButton type="submit" className="self-end">
            Crear
          </AdminButton>
        </form>
      </AdminCard>

      <AdminCard className="space-y-3">
        {roots.map((c) => renderCategory(c))}
      </AdminCard>
    </div>
  );
}
