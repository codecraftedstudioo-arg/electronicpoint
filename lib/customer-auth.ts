import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { assertAuthSecretConfigured } from "@/lib/auth-secret";

const COOKIE_NAME = "ep-customer-session";
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 30;

const DUMMY_PASSWORD_HASH =
  "$2b$12$nqntjcyKwPx8AYRoTLaYveUvPDeefndC4LycP4Ig.esxOQc5aDRfu";

export async function registerCustomer(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}) {
  const email = input.email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new Error("Ya existe una cuenta con ese email");

  const passwordHash = await bcrypt.hash(input.password, 12);
  return prisma.user.create({
    data: {
      email,
      name: input.name.trim(),
      phone: input.phone?.trim() ?? "",
      passwordHash,
    },
    select: { id: true, email: true, name: true },
  });
}

export async function verifyCustomerPassword(email: string, password: string) {
  const normalized = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalized } });
  const hash = user?.passwordHash ?? DUMMY_PASSWORD_HASH;
  const ok = await bcrypt.compare(password, hash);
  if (!user || !ok) return null;
  return { id: user.id, email: user.email, name: user.name };
}

export async function createCustomerSession(userId: string) {
  const token = await new SignJWT({ userId, type: "customer" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("30d")
    .sign(assertAuthSecretConfigured());

  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SEC,
  });
}

export async function destroyCustomerSession() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export async function getCustomerSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, assertAuthSecretConfigured());
    if (payload.type !== "customer") return null;
    const userId = payload.userId as string;
    return prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, phone: true, createdAt: true },
    });
  } catch {
    return null;
  }
}

export { COOKIE_NAME as CUSTOMER_COOKIE_NAME };
