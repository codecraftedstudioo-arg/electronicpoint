/**
 * Completa descripciones faltantes desde electronicpoint.com.ar
 * Uso: npm run sync:descriptions
 */

import { PrismaClient } from "@prisma/client";
import {
  extractJsonLdDescription,
  extractJsonLdName,
  extractUserContentHtml,
  htmlDescriptionToMarkdown,
  namesMatch,
  splitDescriptionAndSpecs,
} from "../lib/reference-product-content";

const REFERENCE_BASE = "https://electronicpoint.com.ar";
const DELAY_MS = 350;

type Report = {
  updated: string[];
  skipped: { slug: string; name: string; reason: string }[];
  failed: { slug: string; name: string; reason: string }[];
};

const prisma = new PrismaClient();

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchHtml(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { "User-Agent": "ElectronicPoint-DescriptionSync/1.0" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

function hasDescription(value: string | null | undefined): boolean {
  return Boolean(value?.trim());
}

async function syncProduct(
  product: {
    id: string;
    slug: string;
    name: string;
    description: string;
    specifications: string;
  },
  report: Report,
  force: boolean,
) {
  if (hasDescription(product.description) && !force) {
    report.skipped.push({
      slug: product.slug,
      name: product.name,
      reason: "Ya tiene descripción",
    });
    return;
  }

  const url = `${REFERENCE_BASE}/productos/${product.slug}/`;

  try {
    const html = await fetchHtml(url);
    const refName = extractJsonLdName(html);

    if (refName && !namesMatch(product.name, refName)) {
      report.failed.push({
        slug: product.slug,
        name: product.name,
        reason: `Nombre no coincide con referencia (${refName})`,
      });
      return;
    }

    const contentHtml = extractUserContentHtml(html);
    if (!contentHtml) {
      report.failed.push({
        slug: product.slug,
        name: product.name,
        reason: "Sin bloque de descripción en la página de referencia",
      });
      return;
    }

    const markdown = htmlDescriptionToMarkdown(contentHtml);
    if (!markdown.trim()) {
      report.failed.push({
        slug: product.slug,
        name: product.name,
        reason: "Descripción vacía en la página de referencia",
      });
      return;
    }

    let { description, specifications } = splitDescriptionAndSpecs(
      markdown,
      extractJsonLdDescription(html),
    );

    if (!description.trim()) {
      const jsonDesc = extractJsonLdDescription(html);
      if (jsonDesc) {
        description = jsonDesc;
      } else if (specifications) {
        description = product.name;
      } else {
        description = product.name;
      }
    }

    if (!description.trim()) {
      report.failed.push({
        slug: product.slug,
        name: product.name,
        reason: "No se pudo extraer contenido válido",
      });
      return;
    }

    await prisma.product.update({
      where: { id: product.id },
      data: {
        description,
        specifications: specifications || product.specifications || "",
      },
    });

    report.updated.push(product.name);
    console.log(`  ✓ ${product.name}`);
    if (specifications) {
      console.log(`    · especificaciones: ${specifications.length} caracteres`);
    }
  } catch (err) {
    report.failed.push({
      slug: product.slug,
      name: product.name,
      reason: err instanceof Error ? err.message : "Error desconocido",
    });
  }
}

async function main() {
  const force = process.argv.includes("--force");
  const report: Report = { updated: [], skipped: [], failed: [] };

  const products = await prisma.product.findMany({
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      specifications: true,
    },
    orderBy: { name: "asc" },
  });

  const pending = products.filter(
    (p) => force || !hasDescription(p.description),
  );

  console.log("Sincronizando descripciones desde electronicpoint.com.ar\n");
  if (force) console.log("Modo: --force (actualizar todas las descripciones)\n");
  console.log(`Productos en base: ${products.length}`);
  console.log(`Sin descripción:   ${pending.length}\n`);

  for (const product of pending) {
    console.log(`Procesando: ${product.name}…`);
    await syncProduct(product, report, force);
    await sleep(DELAY_MS);
  }

  console.log("\n═══════════════════════════════════════════");
  console.log(" RESUMEN — Descripciones");
  console.log("═══════════════════════════════════════════\n");
  console.log(`Actualizados:  ${report.updated.length}`);
  console.log(`Omitidos:      ${report.skipped.length}`);
  console.log(`Fallidos:      ${report.failed.length}\n`);

  if (report.updated.length > 0) {
    console.log("── Actualizados ──");
    report.updated.forEach((n) => console.log(`• ${n}`));
    console.log("");
  }

  if (report.failed.length > 0) {
    console.log("── Fallidos ──");
    report.failed.forEach((f) =>
      console.log(`• ${f.name} (${f.slug}): ${f.reason}`),
    );
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
