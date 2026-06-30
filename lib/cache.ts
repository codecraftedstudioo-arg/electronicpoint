export const CACHE_TAGS = {
  products: "products",
  siteSettings: "site-settings",
  navigation: "navigation",
  hero: "hero",
  banners: "banners",
} as const;

export async function revalidateCatalogCache() {
  const { revalidateTag } = await import("next/cache");
  revalidateTag(CACHE_TAGS.products, "max");
  revalidateTag(CACHE_TAGS.navigation, "max");
}

export async function revalidateSiteContentCache() {
  const { revalidateTag } = await import("next/cache");
  revalidateTag(CACHE_TAGS.siteSettings, "max");
  revalidateTag(CACHE_TAGS.hero, "max");
  revalidateTag(CACHE_TAGS.banners, "max");
}
