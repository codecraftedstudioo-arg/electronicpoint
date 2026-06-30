import type { Product } from "@/lib/types";

export const IPHONE_USADOS_ROOT_SLUG = "iphone-usados";

export type IPhoneUsadosSubcategoryDef = {
  slug: string;
  title: string;
  sortOrder: number;
};

export const IPHONE_USADOS_SUBCATEGORIES: IPhoneUsadosSubcategoryDef[] = [
  { slug: "ver-todos1", title: "Ver Todos", sortOrder: 0 },
  { slug: "iphone-11", title: "iPhone 11", sortOrder: 1 },
  { slug: "iphones", title: "iPhone 12 Pro Max", sortOrder: 2 },
  { slug: "iphone-13", title: "iPhone 13", sortOrder: 3 },
  { slug: "modelo-14", title: "iPhone 14", sortOrder: 4 },
  { slug: "modelo-14-pro-max", title: "iPhone 14 Pro Max", sortOrder: 5 },
  { slug: "iphone", title: "iPhone 15", sortOrder: 6 },
  { slug: "modelo-15-pro", title: "iPhone 15 Pro", sortOrder: 7 },
  { slug: "modelo-15-pro-max", title: "iPhone 15 Pro Max", sortOrder: 8 },
  { slug: "iphone-16-pro", title: "iPhone 16 Pro", sortOrder: 9 },
  { slug: "iphone-16-pro-max", title: "IPhone 16 Pro Max", sortOrder: 10 },
  { slug: "iphone-17-pro-max", title: "iPhone 17 Pro Max", sortOrder: 11 },
];

function norm(value: string) {
  return value.toLowerCase();
}

function hasProVariant(name: string) {
  return /pro/.test(name);
}

function hasProMax(name: string) {
  return /pro\s*max/.test(name);
}

function matchesSubcategoryTitle(product: Product, title: string) {
  if (!product.subcategory) return false;
  return norm(product.subcategory) === norm(title);
}

export function productMatchesIPhoneUsadosSubcategory(
  product: Product,
  subSlug: string,
): boolean {
  if (subSlug === "ver-todos1") return true;

  const def = IPHONE_USADOS_SUBCATEGORIES.find((sub) => sub.slug === subSlug);
  if (def && matchesSubcategoryTitle(product, def.title)) {
    return true;
  }

  const name = norm(product.name);
  const slug = norm(product.slug);

  switch (subSlug) {
    case "iphone-11":
      return /iphone\s*11\b/.test(name) || slug.includes("iphone-11");
    case "iphones":
      return /iphone\s*12\s*pro\s*max/.test(name) || slug.includes("12-pro-max");
    case "iphone-13":
      return /iphone\s*13\b/.test(name) || slug.includes("iphone-13");
    case "modelo-14":
      return (
        (/iphone\s*14\b/.test(name) || slug.includes("iphone-14")) && !hasProVariant(name)
      );
    case "modelo-14-pro-max":
      return /iphone\s*14\s*pro\s*max/.test(name) || slug.includes("14-pro-max");
    case "iphone":
      return (
        (/iphone\s*15\b/.test(name) || slug.includes("iphone-15")) && !hasProVariant(name)
      );
    case "modelo-15-pro":
      return (
        (/iphone\s*15\s*pro\b/.test(name) || slug.includes("15-pro")) && !hasProMax(name)
      );
    case "modelo-15-pro-max":
      return /iphone\s*15\s*pro\s*max/.test(name) || slug.includes("15-pro-max");
    case "iphone-16-pro":
      return (
        (/iphone\s*16\s*pro\b/.test(name) || slug.includes("16-pro")) && !hasProMax(name)
      );
    case "iphone-16-pro-max":
      return /iphone\s*16\s*pro\s*max/.test(name) || slug.includes("16-pro-max");
    case "iphone-17-pro-max":
      return /iphone\s*17\s*pro\s*max/.test(name) || slug.includes("17-pro-max");
    default: {
      const slugNorm = subSlug.replace(/modelo-/, "");
      const needle = subSlug.replace(/modelo-/, "").replace(/iphone-?/, "");
      if (!needle) return false;
      return name.includes(needle) || slug.includes(slugNorm);
    }
  }
}

export function filterProductsByIPhoneUsadosSubSlug(
  subSlug: string,
  products: Product[],
): Product[] {
  if (subSlug === "ver-todos1") return products;
  return products.filter((product) =>
    productMatchesIPhoneUsadosSubcategory(product, subSlug),
  );
}

export function countIPhoneUsadosSubcategoryProducts(
  catalog: Product[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const sub of IPHONE_USADOS_SUBCATEGORIES) {
    counts[sub.slug] =
      sub.slug === "ver-todos1"
        ? catalog.length
        : filterProductsByIPhoneUsadosSubSlug(sub.slug, catalog).length;
  }
  return counts;
}

export function getIPhoneUsadosSubcategoryDef(slug: string) {
  return IPHONE_USADOS_SUBCATEGORIES.find((sub) => sub.slug === slug);
}
