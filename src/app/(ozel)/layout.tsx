// Giriş gerektiren tüm sayfaların ortak çerçevesi: üst menü ve oturum kontrolü.
// "(ozel)" parantezli klasör adrese yazılmaz, yalnızca sayfaları gruplar.
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { requireUser } from "@/features/auth/dal";

export default async function OzelLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();

  return (
    <>
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-sis/10 bg-gece px-4 sm:px-8">
        <Link href="/" aria-label="Ana sayfa">
          <Logo variant="mini" className="w-20" />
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
    </>
  );
}
