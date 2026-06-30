import { NextResponse } from "next/server";
import { destroyCustomerSession, getCustomerSession } from "@/lib/customer-auth";

export async function GET() {
  const user = await getCustomerSession();
  if (!user) return NextResponse.json({ user: null });
  return NextResponse.json({ user });
}

export async function DELETE() {
  await destroyCustomerSession();
  return NextResponse.json({ ok: true });
}
