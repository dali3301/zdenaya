// Yeni fotoğraf ekleme.
import { del, put } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { photos } from "@/db/schema";
import { getCurrentUser } from "@/features/auth/dal";
import { isSameOrigin } from "@/features/auth/same-origin";
import { parseDetails, resolveTakenAt } from "@/features/photos/details";
import { processImage } from "@/features/photos/process-image";

// Vercel bir istekte en fazla yaklaşık 4,5 MB kabul eder; tarayıcı zaten küçültüp gönderir.
const MAX_BYTES = 4 * 1024 * 1024;

const fail = (error: string, status: number) => Response.json({ error }, { status });

function coordinate(value: FormDataEntryValue | null, limit: number) {
  if (typeof value !== "string" || !value) return null;
  const number = Number(value);
  return Number.isFinite(number) && Math.abs(number) <= limit ? number : null;
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail("İstek reddedildi.", 403);
  const user = await getCurrentUser();
  if (!user) return fail("Giriş gerekli.", 401);

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const hash = form?.get("hash");
  if (!form || !(file instanceof File) || typeof hash !== "string" || !/^[0-9a-f]{32}$/.test(hash)) {
    return fail("Eksik ya da hatalı istek.", 400);
  }
  if (file.size > MAX_BYTES) return fail("Fotoğraf çok büyük.", 413);

  let details;
  try {
    details = parseDetails(Object.fromEntries(form));
  } catch (error) {
    return fail((error as Error).message, 400);
  }

  // Aynı fotoğraf ikinci kez eklenmez ve var olan dosyanın üzerine yazılmaz.
  const blobPath = `photos/${hash}.webp`;
  const thumbPath = `thumbs/${hash}.webp`;
  const [existing] = await db.select({ id: photos.id }).from(photos).where(eq(photos.blobPath, blobPath));
  if (existing) return fail("Bu fotoğraf zaten eklenmiş.", 409);

  let image;
  try {
    image = await processImage(Buffer.from(await file.arrayBuffer()));
  } catch {
    return fail("Dosya bir görsel olarak okunamadı.", 400);
  }

  const options = { access: "private", contentType: "image/webp", allowOverwrite: true } as const;
  await Promise.all([put(blobPath, image.full, options), put(thumbPath, image.thumb, options)]);

  const exifTime = form.get("takenAt");
  try {
    await db.insert(photos).values({
      blobPath,
      thumbPath,
      width: image.width,
      height: image.height,
      takenAt: resolveTakenAt(details.day, typeof exifTime === "string" ? new Date(exifTime) : null),
      country: details.country,
      city: details.city,
      note: details.note,
      noteBy: details.note ? Number(user.id) : null,
      latitude: coordinate(form.get("latitude"), 90),
      longitude: coordinate(form.get("longitude"), 180),
      uploadedBy: Number(user.id),
    });
  } catch (error) {
    // Kayıt yazılamadıysa yüklenen dosyalar ortada kalmasın.
    console.error(error);
    await del([blobPath, thumbPath]);
    return fail("Fotoğraf kaydedilemedi. Tekrar dene.", 500);
  }

  return Response.json({ ok: true }, { status: 201 });
}
