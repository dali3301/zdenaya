"use client";

// Seçilen yerin paneli: fotoğraflar ya da boş yer için seçenekler.
import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { Sheet } from "@/components/Sheet";
import { primaryButton, quietButton } from "@/features/photos/PhotoDetailsFields";
import { send } from "@/features/photos/request";
import { photoSrc, type PhotoView } from "@/features/photos/types";

type Props = {
  title: string;
  photos: PhotoView[];
  /** Haritada yeri belli olmayanlar: boş bir yere bağlanabilir. */
  unplaced: PhotoView[];
  place: { country: string; city: string | null };
  onOpen: (id: string) => void;
  onAdd: () => void;
  onClose: () => void;
};

export function PlaceSheet({ title, photos, unplaced, place, onOpen, onAdd, onClose }: Props) {
  return (
    <Sheet title={title} subtitle={photos.length ? `${photos.length} fotoğraf` : "Henüz fotoğraf yok"} bodyKey={`${place.country}-${place.city}`} onClose={onClose}>
      {photos.length ? (
        <>
          <PhotoGrid photos={photos} onOpen={onOpen} />
          <button type="button" className={`${quietButton} mt-4 min-h-11 w-full`} onClick={onAdd}>
            Buraya fotoğraf ekle
          </button>
        </>
      ) : (
        <EmptyPlace title={title} unplaced={unplaced} place={place} onAdd={onAdd} />
      )}
    </Sheet>
  );
}

export function PhotoGrid({ photos, onOpen }: { photos: PhotoView[]; onOpen: (id: string) => void }) {
  return (
    <ul className="grid grid-cols-3 gap-2">
      {photos.map((photo) => (
        <li key={photo.id}>
          <Thumb photo={photo} onClick={() => onOpen(photo.id)} label={`${photo.date ?? "Tarihsiz"} fotoğrafını büyüt`} />
          <p className="mt-1 text-center text-xs text-sis/60">{photo.date ?? "Tarih yok"}</p>
        </li>
      ))}
    </ul>
  );
}

function Thumb({ photo, label, onClick, pressed, children }: { photo: PhotoView; label: string; onClick: () => void; pressed?: boolean; children?: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      className="relative block aspect-square w-full cursor-pointer overflow-hidden rounded-lg bg-gece ring-1 ring-sis/10 hover:ring-kandil/60 aria-pressed:ring-2 aria-pressed:ring-kandil"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- oturum cookie'si gerektiği için next/image kullanılamaz */}
      <img src={photoSrc(photo.id, "kucuk")} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
      {children}
    </button>
  );
}

function EmptyPlace({ title, unplaced, place, onAdd }: Pick<Props, "title" | "unplaced" | "place" | "onAdd">) {
  const router = useRouter();
  const [linking, setLinking] = useState(false);
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set());
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const busy = saving || refreshing;

  const toggle = (id: string) =>
    setChosen((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  async function link() {
    setSaving(true);
    setError("");
    const message = await send("/api/photos/location", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: [...chosen], ...place }),
    });
    setSaving(false);
    if (message) return setError(message);
    startRefresh(() => router.refresh());
  }

  if (!linking) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sis/75">{title} için henüz anı eklenmemiş.</p>
        <button type="button" className={`${primaryButton} min-h-11`} onClick={onAdd}>
          Buraya fotoğraf ekle
        </button>
        {unplaced.length ? (
          <button type="button" className={`${quietButton} min-h-11`} onClick={() => setLinking(true)}>
            Konumsuz fotoğraflardan bağla ({unplaced.length})
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sis/75">{title} için fotoğrafları seç.</p>
      <ul className="grid grid-cols-3 gap-2">
        {unplaced.map((photo) => (
          <li key={photo.id}>
            <Thumb photo={photo} onClick={() => toggle(photo.id)} pressed={chosen.has(photo.id)} label={`${photo.date ?? "Tarihsiz"} fotoğrafını seç`}>
              {chosen.has(photo.id) ? (
                <span aria-hidden="true" className="absolute right-1 top-1 flex size-6 items-center justify-center rounded-full bg-kandil text-gece">
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                </span>
              ) : null}
            </Thumb>
            <p className="mt-1 text-center text-xs text-sis/60">{photo.date ?? "Tarih yok"}</p>
          </li>
        ))}
      </ul>
      <p role="alert" className="text-kandil empty:hidden">
        {error}
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="button" className={`${primaryButton} min-h-11`} onClick={link} disabled={!chosen.size || busy}>
          {busy ? "Bağlanıyor" : `${chosen.size || ""} fotoğrafı bağla`.trim()}
        </button>
        <button type="button" className={`${quietButton} min-h-11`} onClick={() => setLinking(false)} disabled={busy}>
          Vazgeç
        </button>
      </div>
    </div>
  );
}
