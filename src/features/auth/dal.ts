// Asıl güvenlik kapısı: korumalı her sayfa ve API bu fonksiyonlardan geçer.
import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, readSessionToken } from "./session";
import { getUserById } from "./users";

// cache(): aynı istek içinde tekrar çağrılırsa token bir kez doğrulanır.
export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const userId = await readSessionToken(token);
  return userId ? getUserById(userId) : null;
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/giris");
  return user;
}
