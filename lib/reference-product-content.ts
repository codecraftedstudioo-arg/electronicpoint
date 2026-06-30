/**
 * Convierte HTML de descripción de producto (TiendaNube) a markdown limpio.
 */

const ENTITY_MAP: Record<string, string> = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&iacute;": "í",
  "&aacute;": "á",
  "&eacute;": "é",
  "&oacute;": "ó",
  "&uacute;": "ú",
  "&ntilde;": "ñ",
  "&iexcl;": "¡",
  "&iquest;": "¿",
};

export function decodeHtmlEntities(value: string): string {
  let out = value;
  for (const [entity, char] of Object.entries(ENTITY_MAP)) {
    out = out.replaceAll(entity, char);
  }
  out = out.replace(/&#(\d+);/g, (_, code) =>
    String.fromCharCode(Number(code)),
  );
  out = out.replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
    String.fromCharCode(parseInt(hex, 16)),
  );
  return out;
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "))
    .trim();
}

function inlineHtmlToMarkdown(html: string): string {
  let text = html;
  text = text.replace(/<br\s*\/?>/gi, "\n");
  text = text.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, "**$1**");
  text = text.replace(/<b[^>]*>([\s\S]*?)<\/b>/gi, "**$1**");
  text = text.replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, "*$1*");
  text = text.replace(/<i[^>]*>([\s\S]*?)<\/i>/gi, "*$1*");
  text = text.replace(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, "[$2]($1)");
  text = text.replace(/<span[^>]*>([\s\S]*?)<\/span>/gi, "$1");
  text = text.replace(/<[^>]+>/g, "");
  return decodeHtmlEntities(text).replace(/\s+/g, " ").trim();
}

export function extractUserContentHtml(pageHtml: string): string | null {
  const marker = '<div class="product-description user-content">';
  const start = pageHtml.indexOf(marker);
  if (start < 0) return null;

  let i = start + marker.length;
  let depth = 1;
  while (i < pageHtml.length && depth > 0) {
    const nextOpen = pageHtml.indexOf("<div", i);
    const nextClose = pageHtml.indexOf("</div>", i);
    if (nextClose < 0) break;
    if (nextOpen >= 0 && nextOpen < nextClose) {
      depth += 1;
      i = nextOpen + 4;
    } else {
      depth -= 1;
      if (depth === 0) {
        return pageHtml.slice(start + marker.length, nextClose);
      }
      i = nextClose + 6;
    }
  }
  return null;
}

type OrderedBlock = { index: number; text: string };

function isEmptyBlock(text: string): boolean {
  const plain = text.replace(/\*\*/g, "").replace(/\*/g, "").trim();
  return !plain;
}

export function htmlDescriptionToMarkdown(html: string): string {
  const blocks: OrderedBlock[] = [];

  for (const match of html.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi)) {
    const text = inlineHtmlToMarkdown(match[2]);
    if (!isEmptyBlock(text)) {
      blocks.push({
        index: match.index ?? 0,
        text: `${"#".repeat(Number(match[1]))} ${text}`,
      });
    }
  }

  for (const match of html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)) {
    const text = inlineHtmlToMarkdown(match[1]);
    if (!isEmptyBlock(text)) {
      blocks.push({ index: match.index ?? 0, text });
    }
  }

  for (const match of html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)) {
    const text = inlineHtmlToMarkdown(match[1]);
    if (!isEmptyBlock(text)) {
      blocks.push({ index: match.index ?? 0, text: `- ${text}` });
    }
  }

  blocks.sort((a, b) => a.index - b.index);

  if (blocks.length === 0) {
    const fallback = stripTags(html);
    if (fallback) return normalizeMarkdown(fallback);
    return "";
  }

  return normalizeMarkdown(blocks.map((b) => b.text).join("\n\n"));
}

function normalizeMarkdown(text: string): string {
  return text
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}

const SPEC_LINE =
  /^(?:#{1,6}\s*)?(?:\*\*)?(?:garant[ií]a|compatib|contenido de la caja|incluye en la caja|incluye|especificaciones?|caracter[ií]sticas?|condici[oó]n de bater[ií]a|estado general|bater[ií]a|dimensiones|peso|conectividad|material|modelo|sku)/i;

const SPEC_VALUE_LINE = /^\*\*[^*]+\*\*\s*[:：]/;

function isTitleOnlyBlock(paragraph: string): boolean {
  return /^\*\*[^*]+\*\*\s*$/.test(paragraph.trim());
}

function isSpecParagraph(paragraph: string): boolean {
  const t = paragraph.trim();
  if (!t || isEmptyBlock(t)) return false;
  if (isTitleOnlyBlock(t)) return true;
  if (SPEC_LINE.test(t)) return true;
  if (SPEC_VALUE_LINE.test(t)) return true;
  if (/^-\s*[^-]/.test(t) && t.length < 90) return true;
  return false;
}

function formatFeaturePairs(paragraphs: string[]): string {
  const lines: string[] = [];
  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i].trim();
    if (!p || isEmptyBlock(p)) continue;

    if (/^-\s*[^-]/.test(p) && i + 1 < paragraphs.length) {
      const next = paragraphs[i + 1].trim();
      if (next && !/^-\s*[^-]/.test(next) && !SPEC_LINE.test(next)) {
        lines.push(`- **${p.replace(/^-\s*/, "")}**: ${next}`);
        i += 1;
        continue;
      }
    }

    if (p.startsWith("- ")) lines.push(p);
    else if (SPEC_VALUE_LINE.test(p)) lines.push(`- ${p}`);
    else lines.push(`- ${p}`);
  }
  return lines.join("\n");
}

export function splitDescriptionAndSpecs(
  markdown: string,
  jsonLdDescription = "",
): {
  description: string;
  specifications: string;
} {
  const paragraphs = markdown.split(/\n\n+/).filter((p) => p.trim() && !isEmptyBlock(p));
  if (paragraphs.length === 0) {
    return { description: jsonLdDescription, specifications: "" };
  }

  const descBlocks: string[] = [];
  const specBlocks: string[] = [];
  let inSpecs = false;

  for (const p of paragraphs) {
    const isSpec = isSpecParagraph(p);
    if (isSpec) inSpecs = true;

    if (!inSpecs && !isSpec) {
      descBlocks.push(p);
    } else {
      specBlocks.push(p);
    }
  }

  if (descBlocks.length === 0 && specBlocks.length > 0) {
    return {
      description: jsonLdDescription.trim(),
      specifications: normalizeMarkdown(
        `## Detalles del producto\n\n${formatFeaturePairs(specBlocks)}`,
      ),
    };
  }

  let specifications = specBlocks.length
    ? normalizeMarkdown(
        `## Detalles\n\n${formatFeaturePairs(specBlocks)}`,
      )
    : "";

  return {
    description: normalizeMarkdown(descBlocks.join("\n\n")),
    specifications,
  };
}

export function extractJsonLdDescription(pageHtml: string): string {
  const meta = pageHtml.match(
    /<meta name="description" content="((?:\\.|[^"\\])*)"/,
  );
  if (meta) {
    return decodeHtmlEntities(meta[1].replace(/\\"/g, '"')).trim();
  }

  const section =
    pageHtml.split('id="single-product"')[1]?.split("Productos similares")[0] ??
    pageHtml;
  const match = section.match(
    /"@type":\s*"Product"[\s\S]*?"description":\s*"((?:\\.|[^"\\])*)"/,
  );
  if (!match) return "";
  return match[1]
    .replace(/\\"/g, '"')
    .replace(/\\n/g, "\n")
    .replace(/\.\.\.$/, "")
    .trim();
}

export function extractJsonLdName(pageHtml: string): string {
  const section =
    pageHtml.split('id="single-product"')[1]?.split("Productos similares")[0] ??
    pageHtml;
  const match = section.match(
    /"@type":\s*"Product"[\s\S]*?"name":\s*"((?:\\.|[^"\\])*)"/,
  );
  if (!match) {
    const h1 = section.match(/<h1[^>]*>([^<]+)<\/h1>/);
    return h1?.[1].trim() ?? "";
  }
  return match[1].replace(/\\"/g, '"').trim();
}

export function namesMatch(a: string, b: string): boolean {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const na = norm(a);
  const nb = norm(b);
  if (!na || !nb) return true;
  return na.includes(nb) || nb.includes(na) || na === nb;
}
