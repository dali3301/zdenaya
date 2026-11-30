// Koordinat -> ülke/şehir. POST kullanılır ki koordinatlar adres satırı kayıtlarına yazılmasın.
import { getCurrentUser } from "@/features/auth/dal";
import { isSameOrigin } from "@/features/auth/same-origin";
import { findPlace } from "@/features/photos/geocode";

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail("İstek reddedildi.", 403);
  if (!(await getCurrentUser())) return fail("Giriş gerekli.", 401);

  const body = await request.json().catch(() => null);
  const latitude = body?.latitude;
  const longitude = body?.longitude;
  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    !(Math.abs(latitude) <= 90) ||
    !(Math.abs(longitude) <= 180)
  ) {
    return fail("Koordinat geçerli değil.", 400);
  }

  try {
    return Response.json({ place: await findPlace(latitude, longitude) });
  } catch (error) {
    console.error(error);
    return fail("Konum adı şu an bulunamadı.", 502);
  }
}
