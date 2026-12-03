// Fotoğraf düzenleme ve silme. Çağıran API route oturumu önceden kontrol eder.
import "server-only";
import { del } from "@vercel/blob";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { photos } from "@/db/schema";
import { resolveTakenAt, type Details } from "./details";

export async function updatePhoto(id: string, details: Details, userId: number) {
  const [current] = await db
    .select({ takenAt: photos.takenAt, note: photos.note, noteBy: photos.noteBy })
    .from(photos)
    .where(eq(photos.id, id));
  if (!current) return false;

  await db
    .update(photos)
    .set({
      takenAt: resolveTakenAt(details.day, current.takenAt),
      country: details.country,
      city: details.city,
      note: details.note,
      // Notun sahibi yalnızca not metni değişince güncellenir.
      noteBy: details.note === current.note ? current.noteBy : details.note ? userId : null,
    })
    .where(eq(photos.id, id));
  return true;
}

/** Haritadan toplu bağlama. Şehir verilmediyse eldeki şehir yazısı silinmez. */
export async function setPhotoPlace(ids: string[], country: string, city: string | null) {
  const updated = await db
    .update(photos)
    .set({ country, ...(city ? { city } : {}) })
    .where(inArray(photos.id, ids))
    .returning({ id: photos.id });
  return updated.length;
}

export async function deletePhoto(id: string) {
  const [removed] = await db
    .delete(photos)
    .where(eq(photos.id, id))
    .returning({ blobPath: photos.blobPath, thumbPath: photos.thumbPath });
  if (!removed) return false;
  // Önce kayıt silinir: dosya silme başarısız olsa bile galeride kırık fotoğraf kalmaz.
  await del([removed.blobPath, removed.thumbPath]).catch((error) => console.error(error));
  return true;
}
