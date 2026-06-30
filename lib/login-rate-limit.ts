const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const LOCKOUT_MS = 15 * 60 * 1000;

type AttemptRecord = {
  failures: number;
  windowStartedAt: number;
  lockedUntil?: number;
};

const attempts = new Map<string, AttemptRecord>();

function pruneExpired(now: number) {
  for (const [key, record] of attempts) {
    const expired =
      (record.lockedUntil && record.lockedUntil <= now) ||
      (!record.lockedUntil && now - record.windowStartedAt > WINDOW_MS);
    if (expired) attempts.delete(key);
  }
}

export function getLoginRateLimitKey(ip: string, username: string): string {
  return `${ip}:${username.trim().toLowerCase()}`;
}

export function checkLoginRateLimit(key: string): {
  allowed: boolean;
  retryAfterSec?: number;
} {
  const now = Date.now();
  pruneExpired(now);

  const record = attempts.get(key);
  if (!record?.lockedUntil) return { allowed: true };

  if (record.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((record.lockedUntil - now) / 1000),
    };
  }

  attempts.delete(key);
  return { allowed: true };
}

export function recordLoginFailure(key: string) {
  const now = Date.now();
  pruneExpired(now);

  const record = attempts.get(key);
  if (!record || now - record.windowStartedAt > WINDOW_MS) {
    attempts.set(key, { failures: 1, windowStartedAt: now });
    return;
  }

  record.failures += 1;
  if (record.failures >= MAX_ATTEMPTS) {
    record.lockedUntil = now + LOCKOUT_MS;
  }
}

export function clearLoginAttempts(key: string) {
  attempts.delete(key);
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
