"use client";

// Tam ekran inceleme. <dialog> öğesi odağı içeride tutar ve Esc ile kapanır.
import { useEffect, useRef, useState, type KeyboardEvent, type SyntheticEvent, type TouchEvent } from "react";
import { Icon } from "@/components/icons";
import { useModal } from "@/components/use-modal";
import { PhotoPanel, type PanelMode } from "./PhotoPanel";
import { photoSrc, type PhotoView } from "./types";

const SWIPE_PX = 50;
const button =
  "flex size-11 cursor-pointer items-center justify-center rounded-full border border-sis/15 bg-gece/80 hover:border-kandil/60 hover:text-kandil disabled:invisible";

type Props = {
  photos: PhotoView[];
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
};

export function Lightbox({ photos, index, onChange, onClose }: Props) {
  const dialog = useModal();
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [mode, setMode] = useState<PanelMode>("view");
  const photo = photos[index];

  // Komşu fotoğrafları önceden indir: geçişte beklenmesin.
  useEffect(() => {
    for (const next of [photos[index - 1], photos[index + 1]]) {
      if (next) new Image().src = photoSrc(next.id, "buyuk");
    }
  }, [photos, index]);

  const close = () => dialog.current?.close();

  // Düzenleme ya da silme onayı açıkken başka fotoğrafa geçilmez.
  const go = (step: number) => {
    const target = index + step;
    if (mode === "view" && target >= 0 && target < photos.length) onChange(target);
  };

  function handleKey(event: KeyboardEvent) {
    if (event.key === "ArrowLeft") go(-1);
    if (event.key === "ArrowRight") go(1);
  }

  // Esc önce formu kapatır, ikinci basışta pencereyi.
  function handleCancel(event: SyntheticEvent) {
    if (mode === "view") return;
    event.preventDefault();
    setMode("view");
  }

  function handleTouchStart(event: TouchEvent) {
    // İki parmak yakınlaştırma sayılır, kaydırma değil.
    const first = event.touches[0];
    touch.current = event.touches.length === 1 ? { x: first.clientX, y: first.clientY } : null;
  }

  function handleTouchEnd(event: TouchEvent) {
    if (!touch.current) return;
    const dx = event.changedTouches[0].clientX - touch.current.x;
    const dy = event.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onCancel={handleCancel}
      onKeyDown={handleKey}
      aria-label="Fotoğraf"
      className="m-0 h-dvh max-h-none w-full max-w-none bg-gece text-sis"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between p-3">
          <span className="text-sis/55" aria-live="polite">
            {index + 1} / {photos.length}
          </span>
          <button type="button" className={button} onClick={close} aria-label="Kapat">
            <Icon name="close" />
          </button>
        </div>

        <div
          className="relative min-h-0 flex-1"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Büyük görsel inene kadar galeride zaten inmiş küçük hali görünür: boş ekran olmaz. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={`kucuk-${photo.id}`}
            src={photoSrc(photo.id, "kucuk")}
            alt=""
            className="absolute inset-0 size-full object-contain"
          />
          {/* Sıradan <img>: next/image sunucusu oturum cookie'si göndermediği için kullanılamaz. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={photo.id}
            src={photoSrc(photo.id, "buyuk")}
            alt={photo.note ?? photo.date ?? "Fotoğraf"}
            className="absolute inset-0 size-full object-contain"
          />
          {mode === "view" ? (
            <>
              <button
                type="button"
                className={`${button} absolute left-3 top-1/2 -translate-y-1/2`}
                onClick={() => go(-1)}
                disabled={index === 0}
                aria-label="Önceki fotoğraf"
              >
                <Icon name="prev" />
              </button>
              <button
                type="button"
                className={`${button} absolute right-3 top-1/2 -translate-y-1/2`}
                onClick={() => go(1)}
                disabled={index === photos.length - 1}
                aria-label="Sonraki fotoğraf"
              >
                <Icon name="next" />
              </button>
            </>
          ) : null}
        </div>

        <div
          className={`mx-auto w-full max-w-2xl overflow-y-auto p-4 ${mode === "edit" ? "max-h-[65dvh] shrink-0" : "max-h-[45dvh]"}`}
        >
          {/* key: fotoğraf değişince panel sıfırlanır. */}
          <PhotoPanel key={photo.id} photo={photo} mode={mode} onModeChange={setMode} />
        </div>
      </div>
    </dialog>
  );
}
