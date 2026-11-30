// Yükleme öncesi tarayıcıda çalışır: önce EXIF okunur, sonra görsel küçültülür.
import { dayInTurkey } from "./details";

const MAX_SIDE = 2048;

export async function readMeta(file: File) {
  // exifr yalnızca fotoğraf seçilince indirilir.
  const { default: exifr } = await import("exifr");
  const [gps, tags] = await Promise.all([
    exifr.gps(file).catch(() => undefined),
    exifr
      .parse(file, { pick: ["DateTimeOriginal", "OffsetTimeOriginal"], reviveValues: false })
      .catch(() => undefined),
  ]);

  let takenAt: Date | null = null;
  if (tags?.DateTimeOriginal) {
    const [day, time] = String(tags.DateTimeOriginal).split(" ");
    takenAt = new Date(`${day.replaceAll(":", "-")}T${time}${tags.OffsetTimeOriginal ?? "+03:00"}`);
  } else {
    // WhatsApp görsellerinde EXIF yoktur; dosya adındaki tarih denenir.
    const match = file.name.match(/(20\d{2})(\d{2})(\d{2})/);
    if (match) takenAt = new Date(`${match[1]}-${match[2]}-${match[3]}T12:00:00+03:00`);
  }
  if (takenAt && Number.isNaN(takenAt.getTime())) takenAt = null;

  const hasGps = Number.isFinite(gps?.latitude) && Number.isFinite(gps?.longitude);
  return {
    takenAt: takenAt?.toISOString() ?? "",
    day: takenAt ? dayInTurkey(takenAt) : "",
    latitude: hasGps ? String(gps!.latitude) : "",
    longitude: hasGps ? String(gps!.longitude) : "",
  };
}

export type Place = { country: string; city: string };

// Koordinattan ülke ve şehir. Bulunamazsa form boş kalır, yükleme engellenmez.
export async function findPlace(latitude: string, longitude: string): Promise<Place | null> {
  try {
    const response = await fetch("/api/geocode", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ latitude: Number(latitude), longitude: Number(longitude) }),
      signal: AbortSignal.timeout(8000),
    });
    return response.ok ? ((await response.json()).place ?? null) : null;
  } catch {
    return null;
  }
}

// Dosya içeriğinin özeti: aktarım komutuyla aynı yöntem, böylece aynı fotoğraf iki kez eklenmez.
export async function hashFile(file: File) {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

// JPEG kullanılır çünkü her tarayıcı üretebilir; WebP'ye çevirme sunucuda yapılır.
export async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff"; // saydam PNG'ler siyah çıkmasın
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("küçültülemedi"))), "image/jpeg", 0.92),
  );
}
