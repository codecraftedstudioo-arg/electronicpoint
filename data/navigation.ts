import type { NavItem } from "@/lib/types";
import { ACCESORIOS_SUBCATEGORIES } from "@/lib/accesorios-catalog";
import { IPHONE_USADOS_SUBCATEGORIES } from "@/lib/iphone-usados-catalog";

export const NAVIGATION: NavItem[] = [
  { label: "Inicio", href: "/" },
  {
    label: "iPhone usados",
    href: "/iphone-usados/",
    children: IPHONE_USADOS_SUBCATEGORIES.map((sub) => ({
      label: sub.title,
      href: `/iphone-usados/${sub.slug}/`,
    })),
  },
  {
    label: "Accesorios",
    href: "/accesorios1/",
    children: ACCESORIOS_SUBCATEGORIES.map((sub) => ({
      label: sub.title,
      href: `/accesorios1/${sub.slug}/`,
    })),
  },
  { label: "Apple", href: "/apple/" },
  { label: "Auriculares", href: "/auriculares/" },
  { label: "Contacto", href: "/contacto/" },
  { label: "¿Cómo Llegar?", href: "/como-llegar/" },
  {
    label: "Cotizar iPhone",
    href: "/cotizar/",
  },
];

export const CATEGORY_META: Record<
  string,
  { title: string; description: string; slug: string }
> = {
  "iphone-usados": {
    slug: "iphone-usados",
    title: "iPhone usados",
    description: "Oportunidades en iPhone con garantía y envío gratis.",
  },
  accesorios1: {
    slug: "accesorios1",
    title: "Accesorios",
    description:
      "Cargadores, cables, auriculares, accesorios Apple y más.",
  },
  apple: {
    slug: "apple",
    title: "Apple",
    description: "Accesorios originales Apple.",
  },
  auriculares: {
    slug: "auriculares",
    title: "Auriculares",
    description: "Auriculares premium para tu dispositivo.",
  },
};

export const LOGO_URL = "/images/logo.png";
