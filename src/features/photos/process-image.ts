// Siteden yüklenen görseli işler. Kurallar scripts/import-photos.mts ile aynı.
import "server-only";
import sharp from "sharp";

// sharp varsayılan olarak EXIF'i çıktıya yazmaz; rotate() yön bilgisini önce piksellere uygular.
function toWebp(file: Buffer, maxSide: number, quality: number) {
  return sharp(file, { limitInputPixels: 40_000_000 })
    .rotate()
    .resize({ width: maxSide, height: maxSide, fit: "inside", withoutEnlargement: true })
    .webp({ quality })
    .toBuffer({ resolveWithObject: true });
}

export async function processImage(file: Buffer) {
  const [full, thumb] = await Promise.all([toWebp(file, 2048, 82), toWebp(file, 640, 75)]);
  return { full: full.data, thumb: thumb.data, width: full.info.width, height: full.info.height };
}
