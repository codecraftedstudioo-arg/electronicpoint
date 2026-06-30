import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { assertAuthSecretConfigured } from "@/lib/auth-secret";

const COOKIE_NAME = "ep-admin-session";
const SESSION_MAX_AGE_SEC = 60 * 60 * 24;

// Hash fijo para igualar tiempo de respuesta cuando el usuario no existe.
const DUMMY_PASSWORD_HASH =
  "$2b$12$nqntjcyKwPx8AYRoTLaYveUvPDeefndC4LycP4Ig.esxOQc5aDRfu";

export async function verifyPassword(
  username: string,
  password: string,
): Promise<{ id: string; username: string } | null> {
  const user = await prisma.adminUser.findUnique({ where: { username } });
  const hash = user?.passwordHash ?? DUMMY_PASSWORD_HASH;
  const ok = await bcrypt.compare(password, hash);
  if (!user || !ok) return null;
  return { id: user.id, username: user.username };
}

export async function createSession(userId: string) {
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("1d")
    .sign(assertAuthSecretConfigured());

  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_MAX_AGE_SEC,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export async function getSessionUser() {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, assertAuthSecretConfigured());
    const userId = payload.userId as string;
    return prisma.adminUser.findUnique({
      where: { id: userId },
      select: { id: true, username: true, role: true },
    });
  } catch {
    return null;
  }
}

export { COOKIE_NAME };
