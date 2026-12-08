"use client";

// Geniş ekranda sağda duran, telefonda alttan kayarak açılan panel. Harita ve özel günler kullanır.
import { useEffect, useRef, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import "./sheet.css";

const WIDE = "(min-width: 64rem)";
const DRAWER_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

type Props = { title: ReactNode; subtitle?: ReactNode; bodyKey?: string; onClose: () => void; children: ReactNode };

export function Sheet({ title, subtitle, bodyKey, onClose, children }: Props) {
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
      className="sheet"
      aria-labelledby="sheet-title"
      onClose={(event) => event.target === event.currentTarget && onClose()}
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
      <header className="sheet-head" onPointerDown={grab} onPointerMove={pull} onPointerUp={release} onPointerCancel={release}>
        <span aria-hidden="true" className="mx-auto mt-2 block h-1 w-10 rounded-full bg-sis/25 lg:hidden" />
        <div className="flex items-start justify-between gap-3 py-2 pr-2 pl-4">
          <div className="min-w-0 py-1">
            <h2 id="sheet-title" className="font-display text-2xl text-balance break-words">
              {title}
            </h2>
            {subtitle ? (
              <p className="text-sm text-sis/70" aria-live="polite">
                {subtitle}
              </p>
            ) : null}
          </div>
          <button type="button" onClick={close} aria-label="Paneli kapat" className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-gece">
            <Icon name="close" />
          </button>
        </div>
      </header>

      {/* key: içerik değişince kaydırma ve form durumu sıfırlanır, panel açık kalır. */}
      <div key={bodyKey} className="sheet-body">
        {children}
      </div>
    </dialog>
  );
}
