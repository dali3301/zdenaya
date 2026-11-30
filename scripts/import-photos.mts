// fotolar/ klasöründeki görselleri küçültüp WebP yapar, Blob'a yükler ve veritabanına yazar.
// Orijinal dosyalara dokunmaz. Tekrar çalıştırılırsa aktarılmış fotoğrafları atlar.
// Kullanım: npm run import:photos -- <ekleyen kullanıcı: 1 ya da 2>
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import nextEnv from "@next/env";
import { neon } from "@neondatabase/serverless";
import { put } from "@vercel/blob";
import exifr from "exifr";
import sharp from "sharp";

nextEnv.loadEnvConfig(process.cwd());

const uploadedBy = Number(process.argv[2]);
if (uploadedBy !== 1 && uploadedBy !== 2) {
  throw new Error("Ekleyen kullanıcıyı belirt: npm run import:photos -- 1 ya da 2");
}
const sql = neon(process.env.DATABASE_URL!);

// EXIF saat dilimi taşımıyorsa Türkiye saati kabul edilir.
const DEFAULT_OFFSET = "+03:00";

async function readTakenAt(file: Buffer, name: string) {
  // reviveValues: false -> tarih "2025:04:10 16:26:46" metni olarak gelir.
  const exif = await exifr.parse(file, {
    pick: ["DateTimeOriginal", "OffsetTimeOriginal"],
    reviveValues: false,
  });
  if (exif?.DateTimeOriginal) {
    const [day, time] = String(exif.DateTimeOriginal).split(" ");
    const iso = `${day.replaceAll(":", "-")}T${time}${exif.OffsetTimeOriginal ?? DEFAULT_OFFSET}`;
    const date = new Date(iso);
    if (!Number.isNaN(date.getTime())) return { date, source: "EXIF" };
  }
  // WhatsApp görsellerinde EXIF olmaz; dosya adındaki tarih kullanılır (saat bilinmiyorsa 12:00).
  const match = name.match(/(\d{4})(\d{2})(\d{2})(?:_(\d{2})(\d{2})(\d{2}))?/);
  if (!match) return { date: null, source: "yok" };
  const [, y, mo, d, h = "12", mi = "00", s = "00"] = match;
  return { date: new Date(`${y}-${mo}-${d}T${h}:${mi}:${s}${DEFAULT_OFFSET}`), source: "dosya adı" };
}

// sharp varsayılan olarak EXIF'i (konum, cihaz bilgisi) çıktıya yazmaz.
// rotate(): silinmeden önce EXIF'teki yön bilgisini piksellere uygular.
function toWebp(file: Buffer, maxSide: number, quality: number) {
  return sharp(file)
    .rotate()
    .resize({ width: maxSide, height: maxSide, fit: "inside", withoutEnlargement: true })
    .webp({ quality })
    .toBuffer({ resolveWithObject: true });
}

const upload = (pathname: string, body: Buffer) =>
  put(pathname, body, { access: "private", contentType: "image/webp", allowOverwrite: true });

const folder = path.join(process.cwd(), "fotolar");
const names = (await readdir(folder)).filter((n) => /\.(jpe?g|png|webp)$/i.test(n)).sort();
const kb = (bytes: number) => `${Math.round(bytes / 1024)} KB`;

for (const name of names) {
  const file = await readFile(path.join(folder, name));
  // Dosya içeriğinin özeti: aynı fotoğraf iki kez aktarılmaz.
  const hash = createHash("sha256").update(file).digest("hex").slice(0, 32);
  const blobPath = `photos/${hash}.webp`;
  const thumbPath = `thumbs/${hash}.webp`;

  const existing = await sql`select 1 from photos where blob_path = ${blobPath}`;
  if (existing.length) {
    console.log(`${name}: zaten var, atlandı`);
    continue;
  }

  const gps = await exifr.gps(file).catch(() => undefined);
  const hasGps = Number.isFinite(gps?.latitude) && Number.isFinite(gps?.longitude);
  const taken = await readTakenAt(file, name);
  const [full, thumb] = await Promise.all([toWebp(file, 2048, 82), toWebp(file, 640, 75)]);
  await Promise.all([upload(blobPath, full.data), upload(thumbPath, thumb.data)]);

  await sql`
    insert into photos (blob_path, thumb_path, width, height, taken_at, latitude, longitude, uploaded_by)
    values (${blobPath}, ${thumbPath}, ${full.info.width}, ${full.info.height},
            ${taken.date?.toISOString() ?? null},
            ${hasGps ? gps!.latitude : null}, ${hasGps ? gps!.longitude : null}, ${uploadedBy})
    on conflict (blob_path) do nothing`;

  console.log(
    `${name}: ${kb(file.length)} -> ${kb(full.data.length)} + küçük ${kb(thumb.data.length)}, ` +
      `${full.info.width}x${full.info.height}, tarih: ${taken.source}, konum: ${hasGps ? "var" : "yok"}`,
  );
}
