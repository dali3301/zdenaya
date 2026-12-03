"use client";

// Sürekli dönen animasyonlar için durdurma düğmesi (erişilebilirlik kuralı).
import { useState, type ReactNode } from "react";

export function MotionArea({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState(false);

  return (
    <div className="relative" data-paused={paused || undefined}>
      {children}
      <button
        type="button"
        onClick={() => setPaused((value) => !value)}
        aria-label={paused ? "Animasyonu oynat" : "Animasyonu durdur"}
        className="absolute -right-2 top-0 flex size-11 cursor-pointer items-center justify-center rounded-full text-sis/55 hover:text-kandil"
      >
        <svg viewBox="0 0 12 12" className="size-3" fill="currentColor" aria-hidden="true">
          {paused ? <path d="M3 1l8 5-8 5z" /> : <path d="M2 1h3v10H2zM7 1h3v10H7z" />}
        </svg>
      </button>
    </div>
  );
}
