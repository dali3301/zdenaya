// Bir fotoğrafın haritada nereye düştüğünü bulur. Koordinatlar sunucudan dışarı çıkmaz.
import "server-only";
import turkey from "./data/turkey.json";
import world from "./data/world.json";
import { TURKEY, matchCountry, matchProvince } from "./places";
import { equalEarth, mercator, type Projection } from "./projection";
import { nearestRegion, regionAt } from "./geometry";

export type Spot = { country: string | null; province: string | null };

type Source = { country: string | null; city: string | null; latitude: number | null; longitude: number | null };
type MapData = typeof turkey | typeof world;

// Sadeleştirilmiş kıyı çizgisinin hemen dışında kalan sahil fotoğrafları için pay (harita birimi).
const COAST = { turkey: 6, world: 2 };

function find(map: MapData, project: Projection, latitude: number, longitude: number, margin: number) {
  const point = project(map.proj, longitude, latitude);
  return regionAt(map.regions, point) ?? nearestRegion(map.regions, point, margin);
}

// Öncelik yazılı bilgide: kullanıcı yanlış eşleşmeyi elle düzeltebilsin. Yazı yetmezse koordinata bakılır.
export function locate({ country, city, latitude, longitude }: Source): Spot {
  let id = matchCountry(country);
  // Ülke boş ama şehir alanında bir il adı varsa Türkiye sayılır.
  if (!id && !country && matchProvince(city)) id = TURKEY;
  let province = id === TURKEY ? matchProvince(city) : null;

  const hasPoint = latitude !== null && longitude !== null;
  if (hasPoint && (!id || (id === TURKEY && !province))) {
    // Türkiye'nin il sınırları dünya haritasından ayrıntılıdır, önce ona bakılır.
    const hit = regionAt(turkey.regions, mercator(turkey.proj, longitude, latitude));
    if (hit) return { country: TURKEY, province: hit };
    if (!id) id = find(world, equalEarth, latitude, longitude, COAST.world);
    if (id === TURKEY) province = find(turkey, mercator, latitude, longitude, COAST.turkey);
  }
  return { country: id, province };
}
