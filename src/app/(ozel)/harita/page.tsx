// İki kullanıcıya da açık harita sayfası. Girişsiz ziyaretçi proxy.ts ve requireUser ile /giris'e gider.
import type { Metadata } from "next";
import { requireUser } from "@/features/auth/dal";
import { MapExplorer } from "@/features/map/MapExplorer";
import { listMapPhotos } from "@/features/photos/queries";
import "@/features/map/map.css";

export const metadata: Metadata = { title: "Harita" };

export default async function HaritaPage() {
  const [, photos] = await Promise.all([requireUser(), listMapPhotos()]);
  return <MapExplorer photos={photos} />;
}
