// Tek özel gün: düzenleme (PATCH) ve silme (DELETE).
import { getCurrentUser } from "@/features/auth/dal";
import { isSameOrigin } from "@/features/auth/same-origin";
import { parseDay } from "@/features/days/parse";
import { deleteSpecialDay, updateSpecialDay } from "@/features/days/queries";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Context = RouteContext<"/api/days/[id]">;

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function PATCH(request: Request, ctx: Context) {
  if (!isSameOrigin(request)) return fail("İstek reddedildi.", 403);
  if (!(await getCurrentUser())) return fail("Giriş gerekli.", 401);

  const { id } = await ctx.params;
  const body: unknown = await request.json().catch(() => null);
  if (!UUID.test(id)) return fail("Bulunamadı.", 404);
  if (!body || typeof body !== "object") return fail("Eksik ya da hatalı istek.", 400);

  let values;
  try {
    values = parseDay(body as Record<string, unknown>);
  } catch (error) {
    return fail((error as Error).message, 400);
  }
  return (await updateSpecialDay(id, values)) ? Response.json({ ok: true }) : fail("Bulunamadı.", 404);
}

export async function DELETE(request: Request, ctx: Context) {
  if (!isSameOrigin(request)) return fail("İstek reddedildi.", 403);
  if (!(await getCurrentUser())) return fail("Giriş gerekli.", 401);

  const { id } = await ctx.params;
  const removed = UUID.test(id) && (await deleteSpecialDay(id));
  return removed ? Response.json({ ok: true }) : fail("Bu gün silinemez.", 404);
}
