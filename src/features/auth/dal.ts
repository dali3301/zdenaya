// Asıl güvenlik kapısı: korumalı her sayfa ve API bu fonksiyonlardan geçer.
import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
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

/** Çiçek buketi yalnızca Zeynep'indir (USER1_*). Menü ve sayfa aynı kuralı kullanır. */
export const canSeeBouquet = (user: { id: string }) => user.id === "1";

export async function requireBouquetOwner() {
  const user = await requireUser();
  if (!canSeeBouquet(user)) notFound();
  return user;
}
