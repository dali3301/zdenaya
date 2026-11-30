// Oturum token'ını üretir ve doğrular. proxy.ts de kullandığı için next/headers içermez.
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "zdenaya_oturum";
export const SESSION_SECONDS = 60 * 60 * 24 * 30; // 30 gün

export type UserId = "1" | "2";

function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET en az 32 karakter olmalı.");
  }
  return new TextEncoder().encode(secret);
}

export function createSessionToken(userId: UserId) {
  return new SignJWT()
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(secretKey());
}

export async function readSessionToken(token: string | undefined): Promise<UserId | null> {
  if (!token) return null;
  const key = secretKey();
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    return payload.sub === "1" || payload.sub === "2" ? payload.sub : null;
  } catch {
    // İmzası bozuk ya da süresi dolmuş token: oturum yok say.
    return null;
  }
}
