import { NAVIGATION } from "@/data/navigation";
import { IPHONE_USADOS_SUBCATEGORIES } from "@/lib/iphone-usados-catalog";
import { ACCESORIOS_SUBCATEGORIES } from "@/lib/accesorios-catalog";

/** Rutas estáticas indexables (sin checkout ni admin). */
export function getStaticSitemapPaths(): string[] {
  const paths = new Set<string>(["/"]);

  for (const item of NAVIGATION) {
    if (item.href && item.href !== "/") {
      paths.add(item.href);
    }
    for (const child of item.children ?? []) {
      paths.add(child.href);
    }
  }

  paths.add("/iphone-usados/");
  for (const sub of IPHONE_USADOS_SUBCATEGORIES) {
    paths.add(`/iphone-usados/${sub.slug}/`);
  }

  paths.add("/accesorios1/");
  for (const sub of ACCESORIOS_SUBCATEGORIES) {
    paths.add(`/accesorios1/${sub.slug}/`);
  }

  return [...paths];
}
