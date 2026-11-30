// Blob bağlantısını dener: küçük bir test dosyası yükler, okur, gizliliğini kontrol eder ve siler.
// Çalıştırma: npm run test:blob
import nextEnv from "@next/env";
import { del, get, put } from "@vercel/blob";

nextEnv.loadEnvConfig(process.cwd());

const text = "zdenaya blob testi";
const uploaded = await put("test/baglanti.txt", text, {
  access: "private",
  addRandomSuffix: true,
});
console.log("1. yükleme: tamam");

try {
  const result = await get(uploaded.pathname, { access: "private" });
  const body = result?.stream ? await new Response(result.stream).text() : null;
  if (body !== text) throw new Error("Okunan içerik yüklenenle aynı değil.");
  console.log("2. anahtarla okuma: tamam");

  const anonymous = await fetch(uploaded.url);
  if (anonymous.ok) throw new Error("Dosya anahtarsız açılabiliyor! Depo Private değil.");
  console.log(`3. anahtarsız erişim reddedildi: ${anonymous.status}`);
} finally {
  await del(uploaded.url);
  console.log("4. test dosyası silindi");
}
