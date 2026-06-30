export const AUTH_SECRET_MIN_LENGTH = 16;

export function getAuthSecretKey(): Uint8Array | null {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || secret.length < AUTH_SECRET_MIN_LENGTH) {
    return null;
  }
  return new TextEncoder().encode(secret);
}

export function assertAuthSecretConfigured(): Uint8Array {
  const key = getAuthSecretKey();
  if (!key) {
    throw new Error(
      `AUTH_SECRET must be set with at least ${AUTH_SECRET_MIN_LENGTH} characters`,
    );
  }
  return key;
}
