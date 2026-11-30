// Koordinattan ülke ve şehir bulur (OpenStreetMap Nominatim, ücretsiz).
// Kullanım koşulları: https://operations.osmfoundation.org/policies/nominatim/
// En fazla saniyede 1 istek, uygulamayı tanıtan User-Agent, sonuçları önbellekleme ve kaynak gösterme.
import "server-only";

export type Place = { country: string; city: string };

const MIN_GAP_MS = 1100;
const cache = new Map<string, Place>();
let nextSlot = 0;

type Address = Partial<
  Record<"country" | "country_code" | "province" | "state" | "city" | "town" | "village" | "municipality" | "county", string>
>;

function pickCity(a: Address) {
  // Türkiye'de "şehir" il demektir; diğer ülkelerde yerleşim adı daha anlamlıdır.
  if (a.country_code === "tr") return a.province ?? a.state ?? a.city ?? a.town ?? "";
  return a.city ?? a.town ?? a.village ?? a.municipality ?? a.county ?? a.state ?? "";
}

export async function findPlace(latitude: number, longitude: number): Promise<Place | null> {
  // 2 basamak (yaklaşık 1 km): şehir bulmaya yeter, tam adres dışarıya gitmez.
  const lat = latitude.toFixed(2);
  const lon = longitude.toFixed(2);
  const key = `${lat},${lon}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const wait = Math.max(0, nextSlot - Date.now());
  nextSlot = Date.now() + wait + MIN_GAP_MS;
  if (wait) await new Promise((resolve) => setTimeout(resolve, wait));

  const query = new URLSearchParams({ format: "jsonv2", lat, lon, zoom: "10", "accept-language": "tr" });
  const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${query}`, {
    headers: { "User-Agent": "private-photo-gallery/1.0" },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Nominatim ${response.status}`);

  const address: Address | undefined = (await response.json()).address;
  if (!address?.country) return null;
  const place = { country: address.country, city: pickCity(address) };
  cache.set(key, place);
  return place;
}
