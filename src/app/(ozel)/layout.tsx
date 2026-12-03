// Giriş gerektiren tüm sayfaların ortak çerçevesi: üst menü ve oturum kontrolü.
// "(ozel)" parantezli klasör adrese yazılmaz, yalnızca sayfaları gruplar.
import Link from "next/link";
import { canSeeBouquet, requireUser } from "@/features/auth/dal";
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
        <div className="flex min-w-0 items-center gap-1 sm:gap-4">
          <Link href="/harita" className="flex size-11 shrink-0 flex-col items-center justify-center gap-0.5 rounded-md hover:bg-gece-acik hover:text-kandil sm:w-auto sm:flex-row sm:gap-2 sm:px-3">
            {/* Piksel konum iğnesi: kalp simgesiyle aynı tarzda. */}
            <svg viewBox="0 0 7 8" shapeRendering="crispEdges" className="h-4 w-3.5 text-kandil" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M2 0h3v1h1v1h1v3H6v1H5v1H4v1H3V7H2V6H1V5H0V2h1V1h1zm1 2v1H2v1h1v1h1V4h1V3H4V2z" />
            </svg>
            <span className="text-[0.7rem] leading-none sm:text-base">Harita</span>
          </Link>
          {canSeeBouquet(user) && (
            <Link href="/buket" aria-label="Çiçek buketi" className="flex size-11 shrink-0 items-center justify-center rounded-md text-gul hover:bg-gece-acik hover:text-kandil">
              <svg viewBox="0 0 7 6" shapeRendering="crispEdges" className="h-[18px] w-[21px]" fill="currentColor" aria-hidden="true">
                <path d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z" />
              </svg>
            </Link>
          )}
          <span className="truncate text-sis/75">{user.name}</span>
          <form method="post" action="/api/auth/logout">
            <button type="submit" className="min-h-11 cursor-pointer rounded-md px-3 py-2 hover:bg-gece-acik">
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
