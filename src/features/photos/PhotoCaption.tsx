// Fotoğrafın altındaki tarih, konum ve not. Galeri ve lightbox aynı parçayı kullanır.
import type { PhotoView } from "./types";

export function PhotoCaption({ photo }: { photo: PhotoView }) {
  const place = [photo.city, photo.country].filter(Boolean).join(", ");
  return (
    <div className="flex flex-col gap-2">
      <p className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span>{photo.date ?? "Tarih yok"}</span>
        <span className={place ? "text-kandil" : "text-sis/55"}>{place || "Konum eklenmedi"}</span>
      </p>
      {photo.note ? (
        <blockquote className="border-l-2 border-gul pl-3 text-sis/85">
          <p className="whitespace-pre-line break-words">{photo.note}</p>
          {photo.noteBy ? <footer className="mt-1 text-sm text-sis/55">{photo.noteBy}</footer> : null}
        </blockquote>
      ) : (
        <p className="border-l-2 border-gul/40 pl-3 text-sis/55">Henüz not yok</p>
      )}
    </div>
  );
}
