import { NextResponse } from "next/server";
import { isSameOrigin } from "@/features/auth/same-origin";
import { SESSION_COOKIE } from "@/features/auth/session";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "İstek reddedildi." }, { status: 403 });
  }
  // 303: tarayıcı formdan sonra giriş sayfasını GET ile açar.
  const response = new NextResponse(null, { status: 303, headers: { Location: "/giris" } });
  response.cookies.delete(SESSION_COOKIE);
  // Çıkınca tarayıcıda saklanan fotoğraflar da silinsin.
  response.headers.set("Clear-Site-Data", '"cache"');
  return response;
}
