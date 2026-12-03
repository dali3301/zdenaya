// "(sade)" grubu üst menü ve kuşlar olmadan açılan sayfalar içindir; oturum denetimi sayfanın kendisindedir.
import Link from "next/link";
import { requireBouquetOwner } from "@/features/auth/dal";
import { BouquetLoader } from "@/features/pixel/BouquetLoader";
import "@/features/pixel/BouquetScene.css";

export default async function BuketPage() {
  await requireBouquetOwner();

  return (
    <main className="flex min-h-screen min-h-dvh flex-col px-2 py-16">
      <h1 className="sr-only">Çiçek buketi</h1>
      <Link href="/" aria-label="Ana sayfaya dön" className="bouquet-corner-btn bouquet-back-btn">
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className="bouquet-corner-icon" fill="currentColor" aria-hidden="true">
          <path d="M1 5h1V4h1V3h1V2h2v3h5v2H6v3H4V9H3V8H2V7H1z" />
        </svg>
      </Link>
      <BouquetLoader />
    </main>
  );
}
