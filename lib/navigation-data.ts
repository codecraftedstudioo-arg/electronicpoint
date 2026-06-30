import { NAVIGATION } from "@/data/navigation";
import type { NavItem } from "@/lib/types";
import {
  countAccesoriosSubcategoryProducts,
  getAccesoriosCatalogProducts,
  getProductsByCategory,
} from "@/lib/products";
import { countIPhoneUsadosSubcategoryProducts } from "@/lib/iphone-usados-catalog";

function subSlugFromHref(href: string, root: string): string | null {
  const match = href.match(new RegExp(`^/${root}/([^/]+)/?$`));
  return match?.[1] ?? null;
}

export async function getNavigationWithCounts(): Promise<NavItem[]> {
  const [iphoneCatalog, accesoriosCatalog] = await Promise.all([
    getProductsByCategory("iphone-usados"),
    getAccesoriosCatalogProducts(),
  ]);

  const iphoneCounts = countIPhoneUsadosSubcategoryProducts(iphoneCatalog);
  const accesoriosCounts = countAccesoriosSubcategoryProducts(accesoriosCatalog);

  return NAVIGATION.map((item) => {
    if (!item.children) return item;

    if (item.label === "iPhone usados") {
      return {
        ...item,
        children: item.children.map((child) => {
          const slug = subSlugFromHref(child.href, "iphone-usados");
          return {
            ...child,
            count: slug ? (iphoneCounts[slug] ?? 0) : undefined,
          };
        }),
      };
    }

    if (item.label === "Accesorios") {
      return {
        ...item,
        children: item.children.map((child) => {
          const slug = subSlugFromHref(child.href, "accesorios1");
          return {
            ...child,
            count: slug ? (accesoriosCounts[slug] ?? 0) : undefined,
          };
        }),
      };
    }

    return item;
  });
}
