// Art arda yanlış denemeyi sınırlar. Sayaç veritabanında: tüm sunucu kopyaları aynı sayıyı görür.
import "server-only";
import { createHmac } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { loginAttempts } from "@/db/schema";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

const hashKey = (ip: string) =>
  createHmac("sha256", process.env.SESSION_SECRET ?? "").update(ip).digest("hex");

// Deneme hakkını şifre kontrolünden ÖNCE düşer: aynı anda gelen istekler sınırı aşamaz.
// Tek SQL komutu: kayıt yoksa ekler, süresi dolduysa sıfırlar, değilse bir artırır.
export async function takeAttempt(ip: string) {
  const expired = sql`${loginAttempts.resetAt} <= now()`;
  const [row] = await db
    .insert(loginAttempts)
    .values({ key: hashKey(ip), count: 1, resetAt: new Date(Date.now() + WINDOW_MS) })
    .onConflictDoUpdate({
      target: loginAttempts.key,
      set: {
        count: sql`case when ${expired} then 1 else ${loginAttempts.count} + 1 end`,
        resetAt: sql`case when ${expired} then excluded.reset_at else ${loginAttempts.resetAt} end`,
      },
    })
    .returning({ count: loginAttempts.count });
  return row.count <= MAX_ATTEMPTS;
}

export async function clearAttempts(ip: string) {
  await db.delete(loginAttempts).where(eq(loginAttempts.key, hashKey(ip)));
}
