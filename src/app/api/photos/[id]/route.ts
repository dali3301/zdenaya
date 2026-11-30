// Tek fotoğraf: korumalı sunum (GET), düzenleme (PATCH), silme (DELETE).
import { get } from "@vercel/blob";
import { getCurrentUser } from "@/features/auth/dal";
import { isSameOrigin } from "@/features/auth/same-origin";
import { parseDetails } from "@/features/photos/details";
import { deletePhoto, updatePhoto } from "@/features/photos/mutations";
import { findPhotoPaths } from "@/features/photos/queries";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Context = RouteContext<"/api/photos/[id]">;

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function GET(request: Request, ctx: Context) {
  if (!(await getCurrentUser())) return fail("Giriş gerekli.", 401);

  const { id } = await ctx.params;
  const paths = UUID.test(id) ? await findPhotoPaths(id) : null;
  if (!paths) return fail("Bulunamadı.", 404);

  const small = new URL(request.url).searchParams.get("boyut") === "kucuk";
  const file = await get(small ? paths.thumbPath : paths.blobPath, { access: "private" });
  if (!file?.stream) return fail("Bulunamadı.", 404);

  return new Response(file.stream, {
    headers: {
      "Content-Type": "image/webp",
      // private: yalnızca ziyaretçinin tarayıcısı saklar, ortak önbellekler saklamaz.
      "Cache-Control": "private, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function PATCH(request: Request, ctx: Context) {
  if (!isSameOrigin(request)) return fail("İstek reddedildi.", 403);
  const user = await getCurrentUser();
  if (!user) return fail("Giriş gerekli.", 401);

  const { id } = await ctx.params;
  const body: unknown = await request.json().catch(() => null);
  if (!UUID.test(id)) return fail("Bulunamadı.", 404);
  if (!body || typeof body !== "object") return fail("Eksik ya da hatalı istek.", 400);

  let details;
  try {
    details = parseDetails(body as Record<string, unknown>);
  } catch (error) {
    return fail((error as Error).message, 400);
  }

  const found = await updatePhoto(id, details, Number(user.id));
  return found ? Response.json({ ok: true }) : fail("Bulunamadı.", 404);
}

export async function DELETE(request: Request, ctx: Context) {
  if (!isSameOrigin(request)) return fail("İstek reddedildi.", 403);
  if (!(await getCurrentUser())) return fail("Giriş gerekli.", 401);

  const { id } = await ctx.params;
  const found = UUID.test(id) && (await deletePhoto(id));
  return found ? Response.json({ ok: true }) : fail("Bulunamadı.", 404);
}
