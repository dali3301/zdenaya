// Yeni özel gün.
import { getCurrentUser } from "@/features/auth/dal";
import { isSameOrigin } from "@/features/auth/same-origin";
import { parseDay } from "@/features/days/parse";
import { createSpecialDay } from "@/features/days/queries";

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail("İstek reddedildi.", 403);
  const user = await getCurrentUser();
  if (!user) return fail("Giriş gerekli.", 401);

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return fail("Eksik ya da hatalı istek.", 400);

  let values;
  try {
    values = parseDay(body as Record<string, unknown>);
  } catch (error) {
    return fail((error as Error).message, 400);
  }
  await createSpecialDay(values, Number(user.id));
  return Response.json({ ok: true }, { status: 201 });
}
