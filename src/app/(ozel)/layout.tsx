// Giriş gerektiren tüm sayfaların ortak çerçevesi: üst menü ve oturum kontrolü.
// "(ozel)" parantezli klasör adrese yazılmaz, yalnızca sayfaları gruplar.
import Link from "next/link";
import { requireUser } from "@/features/auth/dal";
import { BirdPerch } from "@/features/birds/BirdPerch";
import { HeaderScene } from "@/features/pixel/HeaderScene";

export default async function OzelLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();

  return (
    <>
      <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-sis/10 bg-gece px-4 sm:px-8">
        <Link href="/" aria-label="Ana sayfa" className="shot-link shrink-0 self-end rounded-md">
          <HeaderScene className="block h-[4.5rem] w-auto" />
        </Link>
        <div className="flex min-w-0 items-center gap-4">
          <span className="truncate text-sis/75">{user.name}</span>
          <form method="post" action="/api/auth/logout">
            <button type="submit" className="cursor-pointer rounded-md px-3 py-2 hover:bg-gece-acik">
              Çıkış
            </button>
          </form>
        </div>
      </header>
      {children}
      {/* Köşedeki kuşlar son satırı kapatmasın diye sayfanın altında boşluk. */}
      <div aria-hidden="true" className="h-32 shrink-0" />
      <BirdPerch />
    </>
  );
}
