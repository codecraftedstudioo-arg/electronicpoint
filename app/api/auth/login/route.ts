import { NextResponse } from "next/server";
import { verifyPassword, createSession } from "@/lib/auth";
import {
  checkLoginRateLimit,
  clearLoginAttempts,
  getClientIp,
  getLoginRateLimitKey,
  recordLoginFailure,
} from "@/lib/login-rate-limit";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();
    if (!username || !password) {
      return NextResponse.json({ error: "Credenciales requeridas" }, { status: 400 });
    }

    const rateLimitKey = getLoginRateLimitKey(getClientIp(request), username);
    const rateLimit = checkLoginRateLimit(rateLimitKey);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Demasiados intentos. Probá de nuevo más tarde." },
        {
          status: 429,
          headers: rateLimit.retryAfterSec
            ? { "Retry-After": String(rateLimit.retryAfterSec) }
            : undefined,
        },
      );
    }

    const user = await verifyPassword(username, password);
    if (!user) {
      recordLoginFailure(rateLimitKey);
      return NextResponse.json(
        { error: "Usuario o contraseña incorrectos" },
        { status: 401 },
      );
    }

    clearLoginAttempts(rateLimitKey);
    await createSession(user.id);
    return NextResponse.json({ ok: true, username: user.username });
  } catch {
    return NextResponse.json({ error: "Error de autenticación" }, { status: 500 });
  }
}
