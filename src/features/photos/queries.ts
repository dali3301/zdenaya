// Fotoğraf sorguları. Her fonksiyon önce oturumu kontrol eder.
import "server-only";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { photos } from "@/db/schema";
import { requireUser } from "@/features/auth/dal";
import { getUserById } from "@/features/auth/users";
import { locate, type Spot } from "@/features/map/locate";
import { dayInTurkey } from "./details";
import type { PhotoView } from "./types";

export type MapPhoto = PhotoView & { spot: Spot };

// Vercel sunucuları UTC çalışır; saat dilimi verilmezse gece çekilen fotoğrafın günü kayabilir.
const timeZone = "Europe/Istanbul";
const dayFormat = new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone });
const monthFormat = new Intl.DateTimeFormat("tr-TR", { month: "long", year: "numeric", timeZone });

// Yalnızca ekranda gereken sütunlar seçilir.
const viewColumns = {
  id: photos.id,
  width: photos.width,
  height: photos.height,
  takenAt: photos.takenAt,
  country: photos.country,
  city: photos.city,
  note: photos.note,
  noteBy: photos.noteBy,
};

const newestFirst = [sql`${photos.takenAt} desc nulls last`, photos.id] as const;

type Row = Pick<typeof photos.$inferSelect, keyof typeof viewColumns>;

const toView = (row: Row): PhotoView => ({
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
});

export async function listPhotos(): Promise<PhotoView[]> {
  await requireUser();
  const rows = await db.select(viewColumns).from(photos).orderBy(...newestFirst);
  return rows.map(toView);
}

/** Harita için: her fotoğrafın düştüğü ülke ve il sunucuda bulunur, koordinatlar tarayıcıya gitmez. */
export async function listMapPhotos(): Promise<MapPhoto[]> {
  await requireUser();
  const rows = await db
    .select({ ...viewColumns, latitude: photos.latitude, longitude: photos.longitude })
    .from(photos)
    .orderBy(...newestFirst);
  return rows.map((row) => ({ ...toView(row), spot: locate(row) }));
}

export async function findPhotoPaths(id: string) {
  const [row] = await db
    .select({ blobPath: photos.blobPath, thumbPath: photos.thumbPath })
    .from(photos)
    .where(eq(photos.id, id))
    .limit(1);
  return row ?? null;
}
