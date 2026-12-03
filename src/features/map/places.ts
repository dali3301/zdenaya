// Yazılı ülke ve il adlarını tek biçime getirir. Hem sunucuda hem formda kullanılır; geometri içermez.
import data from "./data/places.json";

export const TURKEY = "TR";
export const COUNTRIES: readonly { id: string; name: string }[] = data.countries;
export const PROVINCES: readonly { id: string; name: string }[] = data.provinces;

/** "TÜRKİYE", "Turkiye" ve "türkiye" aynı anahtara iner. */
export function fold(text: string) {
  return text
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ı/g, "i")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const countryByKey = new Map<string, string>();
for (const country of data.countries) {
  for (const name of [country.name, ...country.aliases]) countryByKey.set(fold(name), country.id);
}

const provinceByKey = new Map(data.provinces.map((p) => [fold(p.name), p.id]));
// Eski ya da kısa adlar ve il merkezinin farklı adı.
const PROVINCE_ALIASES: Record<string, string> = {
  afyon: "Afyonkarahisar",
  icel: "Mersin",
  antep: "Gaziantep",
  urfa: "Şanlıurfa",
  maras: "Kahramanmaraş",
  izmit: "Kocaeli",
  adapazari: "Sakarya",
  antakya: "Hatay",
};
for (const [alias, name] of Object.entries(PROVINCE_ALIASES)) {
  const id = provinceByKey.get(fold(name));
  if (id) provinceByKey.set(alias, id);
}

export function matchCountry(text: string | null | undefined) {
  return text ? (countryByKey.get(fold(text)) ?? null) : null;
}

export function matchProvince(text: string | null | undefined) {
  if (!text) return null;
  // "Ankara Province", "Ankara İli", "Ankara Büyükşehir Belediyesi" -> "ankara"
  const key = fold(text).replace(/ (province|ili|il|buyuksehir belediyesi|valiligi)$/, "");
  return provinceByKey.get(key) ?? null;
}

export const countryName = (id: string) => COUNTRIES.find((c) => c.id === id)?.name ?? id;
export const provinceName = (id: string) => PROVINCES.find((p) => p.id === id)?.name ?? id;
