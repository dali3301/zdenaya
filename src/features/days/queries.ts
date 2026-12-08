// Özel günleri okuma ve yazma. Okuma oturumu kendi denetler; yazanları çağıran API route denetler.
import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { specialDays } from "@/db/schema";
import { requireUser } from "@/features/auth/dal";
import type { SpecialDay } from "./dates";
import type { parseDay } from "./parse";

type Values = ReturnType<typeof parseDay>;

export async function listSpecialDays(): Promise<SpecialDay[]> {
  await requireUser();
  return db
    .select({
      id: specialDays.id,
      title: specialDays.title,
      month: specialDays.month,
      day: specialDays.day,
      startYear: specialDays.startYear,
      kind: specialDays.kind,
      person: specialDays.person,
      isYearly: specialDays.isYearly,
      isRelationshipStart: specialDays.isRelationshipStart,
    })
    .from(specialDays);
}

export async function createSpecialDay(values: Values, userId: number) {
  await db.insert(specialDays).values({ ...values, createdBy: userId });
}

export async function updateSpecialDay(id: string, values: Values) {
  const [current] = await db.select({ start: specialDays.isRelationshipStart }).from(specialDays).where(eq(specialDays.id, id));
  if (!current) return false;
  // Sayacın başlangıcı yalnızca tarihi ve adı değiştirilebilir; her zaman yıllık yıldönümüdür.
  const next = current.start
    ? { ...values, kind: "anniversary" as const, person: null, isYearly: true, startYear: values.startYear }
    : values;
  if (current.start && next.startYear === null) return false;
  await db.update(specialDays).set(next).where(eq(specialDays.id, id));
  return true;
}

/** Sayacın başlangıç kaydı silinemez. */
export async function deleteSpecialDay(id: string) {
  const removed = await db
    .delete(specialDays)
    .where(and(eq(specialDays.id, id), eq(specialDays.isRelationshipStart, false)))
    .returning({ id: specialDays.id });
  return removed.length > 0;
}
