// Fotoğraf sorguları. Her fonksiyon önce oturumu kontrol eder.
import "server-only";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { photos } from "@/db/schema";
import { requireUser } from "@/features/auth/dal";
import { getUserById } from "@/features/auth/users";
import { dayInTurkey } from "./details";
import type { PhotoView } from "./types";

// Vercel sunucuları UTC çalışır; saat dilimi verilmezse gece çekilen fotoğrafın günü kayabilir.
const timeZone = "Europe/Istanbul";
const dayFormat = new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone });
const monthFormat = new Intl.DateTimeFormat("tr-TR", { month: "long", year: "numeric", timeZone });

export async function listPhotos(): Promise<PhotoView[]> {
  await requireUser();

  // Yalnızca ekranda gereken sütunlar seçilir.
  const rows = await db
    .select({
      id: photos.id,
      width: photos.width,
      height: photos.height,
      takenAt: photos.takenAt,
      country: photos.country,
      city: photos.city,
      note: photos.note,
      noteBy: photos.noteBy,
    })
    .from(photos)
    .orderBy(sql`${photos.takenAt} desc nulls last`, photos.id);

  return rows.map((row) => ({
    id: row.id,
    width: row.width,
    height: row.height,
    month: row.takenAt ? monthFormat.format(row.takenAt) : "Tarihi bilinmeyenler",
    date: row.takenAt ? dayFormat.format(row.takenAt) : null,
    day: row.takenAt ? dayInTurkey(row.takenAt) : "",
    country: row.country,
    city: row.city,
    note: row.note,
    noteBy: row.noteBy === 1 || row.noteBy === 2 ? (getUserById(`${row.noteBy}`)?.name ?? null) : null,
  }));
}

export async function findPhotoPaths(id: string) {
  const [row] = await db
    .select({ blobPath: photos.blobPath, thumbPath: photos.thumbPath })
    .from(photos)
    .where(eq(photos.id, id))
    .limit(1);
  return row ?? null;
}
