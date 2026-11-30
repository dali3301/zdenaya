import { NextResponse } from "next/server";
import { clearAttempts, takeAttempt } from "@/features/auth/rate-limit";
import { isSameOrigin } from "@/features/auth/same-origin";
import { SESSION_COOKIE, SESSION_SECONDS, createSessionToken } from "@/features/auth/session";
import { findUserByPassword } from "@/features/auth/users";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail("İstek reddedildi.", 403);

  // Vercel bu başlığa ziyaretçinin gerçek IP adresini yazar.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "yerel";

  const body: unknown = await request.json().catch(() => null);
  const password = (body as { password?: unknown } | null)?.password;
  if (typeof password !== "string" || !password || password.length > 200) {
    return fail("Şifreni yaz.", 400);
  }

  let userId;
  let token;
  try {
    if (!(await takeAttempt(ip))) {
      return fail("Çok fazla deneme oldu. 15 dakika sonra tekrar dene.", 429);
    }
    userId = findUserByPassword(password)?.id;
    token = userId ? await createSessionToken(userId) : undefined;
    if (token) await clearAttempts(ip);
  } catch (error) {
    console.error(error);
    return fail("Giriş şu an yapılamıyor. Sunucu kayıtlarına bak.", 500);
  }
  if (!token) return fail("Şifre yanlış.", 401);

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true, // tarayıcıdaki JavaScript okuyamaz
    secure: process.env.NODE_ENV === "production", // yalnızca HTTPS
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return response;
}
