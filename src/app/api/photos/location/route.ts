// Haritadan "bu fotoğrafları buraya bağla": seçilen fotoğrafların ülke ve ilini yazar.
import { getCurrentUser } from "@/features/auth/dal";
import { isSameOrigin } from "@/features/auth/same-origin";
import { matchCountry } from "@/features/map/places";
import { parseDetails } from "@/features/photos/details";
import { setPhotoPlace } from "@/features/photos/mutations";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_PHOTOS = 200;

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail("İstek reddedildi.", 403);
  if (!(await getCurrentUser())) return fail("Giriş gerekli.", 401);

  const body = await request.json().catch(() => null);
  const ids: unknown = body?.ids;
  if (!Array.isArray(ids) || !ids.length || ids.length > MAX_PHOTOS || !ids.every((id) => typeof id === "string" && UUID.test(id))) {
    return fail("Eksik ya da hatalı istek.", 400);
  }

  let details;
  try {
    details = parseDetails({ country: body.country, city: body.city });
  } catch (error) {
    return fail((error as Error).message, 400);
  }
  // Yalnızca haritanın tanıdığı bir ülke yazılabilir.
  if (!details.country || !matchCountry(details.country)) return fail("Ülke tanınmadı.", 400);

  const count = await setPhotoPlace(ids as string[], details.country, details.city);
  return count ? Response.json({ ok: true }) : fail("Bulunamadı.", 404);
}
