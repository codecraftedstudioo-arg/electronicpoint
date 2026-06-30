/**
 * Extrae URLs de galería de producto desde HTML de TiendaNube (1024px).
 */

export function extractProductGalleryImages(html: string): string[] {
  const productSection =
    html.split('id="single-product"')[1]?.split("Productos similares")[0] ?? html;

  const galleryMatches = [
    ...productSection.matchAll(
      /href="(\/\/dcdn-us\.mitiendanube\.com\/stores\/006\/472\/680\/products\/[^"]+1024-1024\.webp)"/g,
    ),
  ];

  const images: string[] = [];
  const seen = new Set<string>();

  for (const match of galleryMatches) {
    const url = `https:${match[1]}`;
    const key = normalizeImageUrl(url);
    if (!seen.has(key)) {
      seen.add(key);
      images.push(url);
    }
  }

  if (images.length === 0) {
    const imageMatch = productSection.match(/"image":\s*"([^"]+)"/);
    if (imageMatch) {
      images.push(
        imageMatch[1].replace(/-480-0\.webp$/, "-1024-1024.webp"),
      );
    }
  }

  return images;
}

export function normalizeImageUrl(url: string): string {
  return url.split("?")[0].replace(/^http:/, "https:");
}

export function galleryUrlsMatch(current: string[], reference: string[]): boolean {
  if (current.length !== reference.length) return false;
  return current.every(
    (url, i) => normalizeImageUrl(url) === normalizeImageUrl(reference[i]),
  );
}
