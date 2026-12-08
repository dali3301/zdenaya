import { requireUser } from "@/features/auth/dal";
import { DaysStrip } from "@/features/days/DaysStrip";
import { listSpecialDays } from "@/features/days/queries";
import { dayInTurkey } from "@/features/photos/details";
import { Gallery } from "@/features/photos/Gallery";
import { listPhotos } from "@/features/photos/queries";
import { UploadPhoto } from "@/features/photos/UploadPhoto";

export default async function GaleriPage() {
  // Layout her geçişte yeniden çalışmayabilir, bu yüzden sayfa da kendisi kontrol eder.
  const [user, photos, days] = await Promise.all([requireUser(), listPhotos(), listSpecialDays()]);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl">Merhaba, {user.name}</h1>
        <UploadPhoto />
      </div>
      <div className="mt-5">
        {/* Bugünün tarihi sunucudan gider: tarayıcının saati yanlış olsa da hesap Türkiye gününe göredir. */}
        <DaysStrip items={days} today={dayInTurkey(new Date())} />
      </div>
      {photos.length ? (
        <Gallery photos={photos} />
      ) : (
        <p className="mt-3 text-sis/75">Henüz fotoğraf yok.</p>
      )}
    </main>
  );
}
