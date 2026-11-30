// İlk kapı: oturumu olmayanı hızlıca giriş sayfasına yollar. Asıl kontrol features/auth/dal.ts içinde.
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, readSessionToken } from "@/features/auth/session";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const userId = await readSessionToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname === "/giris") {
    return userId ? NextResponse.redirect(new URL("/", request.url)) : NextResponse.next();
  }
  if (userId) return NextResponse.next();
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Giriş gerekli." }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/giris", request.url));
}

export const config = {
  // Giriş/çıkış API'si ve Next.js'in statik dosyaları kontrol dışında.
  matcher: ["/((?!api/auth/|_next/static|_next/image|favicon.ico).*)"],
};
