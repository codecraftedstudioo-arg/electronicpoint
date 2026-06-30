import { NextResponse } from "next/server";
import { isValidSearchQuery, searchProducts } from "@/lib/product-search";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";

  if (!isValidSearchQuery(query)) {
    return NextResponse.json({ query, groups: [] });
  }

  const groups = await searchProducts(query);
  return NextResponse.json({ query, groups });
}
