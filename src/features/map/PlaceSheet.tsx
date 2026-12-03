"use client";

// Seçilen yerin paneli. Geniş ekranda sağda durur ve harita kullanılmaya devam eder;
// telefonda alttan kayarak açılan modal çekmecedir.
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import { primaryButton, quietButton } from "@/features/photos/PhotoDetailsFields";
import { send } from "@/features/photos/request";
import { photoSrc, type PhotoView } from "@/features/photos/types";

export const WIDE = "(min-width: 64rem)";
const DRAWER_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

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
  const dialog = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ y: number; time: number } | null>(null);
  const closing = useRef(false);

  // Temizlikte close() çağrılmaz (bkz. use-modal.ts).
  useEffect(() => {
    const element = dialog.current!;
    if (element.open) return;
    if (window.matchMedia(WIDE).matches) element.show();
    else element.showModal();
  }, []);

  // Kapanırken geldiği yöne kayar, sonra gerçekten kapanır.
  function close() {
    const element = dialog.current;
    if (!element || closing.current) return;
    closing.current = true;
    const out = window.matchMedia(WIDE).matches ? "translateX(100%)" : "translateY(100%)";
    element.animate([{ transform: element.style.transform || "none" }, { transform: out }], { duration: 200, easing: DRAWER_EASE, fill: "forwards" });
    // Animasyonun bitiş sözü beklenmez: arka plandaki sekmede hiç gelmeyebilir.
    window.setTimeout(() => element.close(), 200);
  }

  // Dışına dokununca kapanır. Safari "closedby" bilmediği için elle denetlenir.
  function clickOutside(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const box = event.currentTarget.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) close();
  }

  // Telefonda başlıktan aşağı çekince kapanır; hızlı bir fiske de yeter.
  function grab(event: PointerEvent<HTMLElement>) {
    if (window.matchMedia(WIDE).matches || (event.target as Element).closest("button") || drag.current) return;
    drag.current = { y: event.clientY, time: event.timeStamp };
    event.currentTarget.setPointerCapture(event.pointerId);
    dialog.current!.style.transition = "none";
  }
  function pull(event: PointerEvent) {
    if (!drag.current) return;
    dialog.current!.style.transform = `translateY(${Math.max(0, event.clientY - drag.current.y)}px)`;
  }
  function release(event: PointerEvent) {
    if (!drag.current) return;
    const distance = event.clientY - drag.current.y;
    const speed = distance / Math.max(1, event.timeStamp - drag.current.time);
    drag.current = null;
    if (distance > 120 || (distance > 20 && speed > 0.4)) return close();
    const element = dialog.current!;
    element.style.transition = `transform 250ms ${DRAWER_EASE}`;
    element.style.transform = "";
  }

  return (
    <dialog
      ref={dialog}
      className="place-sheet"
      aria-labelledby="place-title"
      onClose={onClose}
      onClick={clickOutside}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      // Modal olmayan panelde Esc'i tarayıcı işlemez.
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        close();
      }}
    >
      <header className="place-sheet-head" onPointerDown={grab} onPointerMove={pull} onPointerUp={release} onPointerCancel={release}>
        <span aria-hidden="true" className="mx-auto mt-2 block h-1 w-10 rounded-full bg-sis/25 lg:hidden" />
        <div className="flex items-start justify-between gap-3 py-2 pr-2 pl-4">
          <div className="min-w-0 py-1">
            <h2 id="place-title" className="font-display text-2xl break-words">
              {title}
            </h2>
            <p className="text-sm text-sis/70" aria-live="polite">
              {photos.length ? `${photos.length} fotoğraf` : "Henüz fotoğraf yok"}
            </p>
          </div>
          <button type="button" onClick={close} aria-label="Paneli kapat" className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-gece">
            <Icon name="close" />
          </button>
        </div>
      </header>

      {/* key: başka yer seçilince içerik sıfırlanır, panel açık kalır. */}
      <div key={`${place.country}-${place.city}`} className="place-sheet-body">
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
      </div>
    </dialog>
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
