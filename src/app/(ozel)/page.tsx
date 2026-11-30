import { requireUser } from "@/features/auth/dal";
import { Gallery } from "@/features/photos/Gallery";
import { listPhotos } from "@/features/photos/queries";
import { UploadPhoto } from "@/features/photos/UploadPhoto";

export default async function GaleriPage() {
  // Layout her geçişte yeniden çalışmayabilir, bu yüzden sayfa da kendisi kontrol eder.
  const [user, photos] = await Promise.all([requireUser(), listPhotos()]);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl">Merhaba, {user.name}</h1>
        <UploadPhoto />
      </div>
      {photos.length ? (
        <Gallery photos={photos} />
      ) : (
        <p className="mt-3 text-sis/75">Henüz fotoğraf yok.</p>
      )}
    </main>
  );
}
