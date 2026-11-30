"use client";

// Aylara göre gruplanmış galeri. Hangi fotoğrafın tam ekran açık olduğunu burası tutar.
import { useState } from "react";
import { Lightbox } from "./Lightbox";
import { PhotoCaption } from "./PhotoCaption";
import { photoSrc, type PhotoView } from "./types";

export function Gallery({ photos }: { photos: PhotoView[] }) {
  // Sıra numarası yerine kimlik tutulur: tarih değişince ya da silinince sıra kayar.
  const [openId, setOpenId] = useState<string | null>(null);
  const openIndex = photos.findIndex((photo) => photo.id === openId);

  // Liste tarihe göre sıralı geldiği için aynı ayın fotoğrafları art ardadır.
  const months = new Map<string, { photo: PhotoView; index: number }[]>();
  photos.forEach((photo, index) => {
    const group = months.get(photo.month) ?? [];
    group.push({ photo, index });
    months.set(photo.month, group);
  });

  return (
    <>
      {Array.from(months, ([month, items]) => (
        <section key={month} className="mt-16">
          <h2 className="mb-6 flex items-center gap-4 font-display text-2xl text-sis/90">
            {month}
            <span aria-hidden className="h-px flex-1 bg-linear-to-r from-kandil/50 via-gul/40 to-transparent" />
          </h2>
          <ul className="grid items-start gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {items.map(({ photo, index }) => (
              <li key={photo.id} className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => setOpenId(photo.id)}
                  aria-label={`${photo.date ?? "Tarihsiz"} fotoğrafını büyüt`}
                  className="group cursor-zoom-in overflow-hidden rounded-xl bg-gece-acik ring-1 ring-sis/10 hover:ring-kandil/60"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoSrc(photo.id, "kucuk")}
                    // width/height: yer baştan ayrılır, sayfa yüklenirken zıplamaz.
                    width={photo.width}
                    height={photo.height}
                    loading={index < 3 ? "eager" : "lazy"}
                    decoding="async"
                    alt=""
                    className="h-auto w-full transition-[scale] duration-300 ease-out group-hover:scale-[1.025]"
                  />
                </button>
                <PhotoCaption photo={photo} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      {openIndex === -1 ? null : (
        <Lightbox
          photos={photos}
          index={openIndex}
          onChange={(index) => setOpenId(photos[index].id)}
          onClose={() => setOpenId(null)}
        />
      )}
    </>
  );
}
