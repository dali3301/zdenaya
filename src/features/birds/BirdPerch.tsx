"use client";

// Sağ alt köşedeki dal: Sarı oynar, Badem huysuzlanır. Tıklayınca anı sahnesi açılır.
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Bird } from "./Bird";
import branch from "./branch.png";
import { PauseButton } from "./PauseButton";
import { repeat, script, useTimeline } from "./timeline";

// Büyük sahnenin kodu yalnızca açılınca indirilir.
const BirdScene = dynamic(() => import("./BirdScene").then((m) => m.BirdScene));

const bob = [
  { frame: "up", ms: 130 },
  { frame: "down", ms: 130 },
];
const scratch = [
  { frame: "scratch1", ms: 130 },
  { frame: "scratch2", ms: 130 },
];

// Sarı: konuşkan ve oyuncu.
const SARI = script({ x: 48, y: 66, flip: false }, [
  { frame: "idle", ms: 900 },
  ...repeat(4, bob),
  { frame: "chat", ms: 220 },
  { frame: "idle", ms: 700 },
  { frame: "look", ms: 900 },
  { frame: "idle", ms: 250 },
  { frame: "peer", ms: 800 },
  { frame: "fluff", ms: 220 },
  { frame: "idle", ms: 120 },
  { frame: "fluff", ms: 600 },
  ...repeat(4, scratch),
  { frame: "idle", ms: 800 },
  { frame: "blink", ms: 140 },
  { frame: "idle", ms: 500 },
  ...repeat(3, bob),
  { frame: "chat", ms: 160 },
  { frame: "idle", ms: 1200 },
  { frame: "sleep", ms: 4200 },
]);

// Badem: kendi halinde, sık sık kabarıp uyur.
const BADEM = script({ x: 94, y: 66, flip: true }, [
  { frame: "idle", ms: 2600 },
  { frame: "blink", ms: 160 },
  { frame: "idle", ms: 1700 },
  { frame: "look", ms: 1300 },
  { frame: "idle", ms: 900 },
  { frame: "fluff", ms: 900 },
  { frame: "idle", ms: 1400 },
  { frame: "ball", ms: 4800 },
  { frame: "blink", ms: 220 },
  { frame: "idle", ms: 2000 },
  { frame: "sleep", ms: 3600 },
]);

// İmleç yaklaşınca: geri çekil, gaga aç, ciyakla.
const GRUMPY = script({ x: 97, y: 66, flip: true }, [
  { frame: "recoil", ms: 200 },
  { frame: "squawk", ms: 260 },
  { frame: "recoil", ms: 130 },
  { frame: "squawk", ms: 320 },
  { frame: "recoil", ms: 800 },
]);

const NEAR_PX = 85;
const CALM_MS = 2500;

export function BirdPerch() {
  const [paused, setPaused] = useState(false);
  const [open, setOpen] = useState(false);
  const [grumpy, setGrumpy] = useState<number | null>(null);
  const bademSpot = useRef<SVGCircleElement>(null);
  const calmUntil = useRef(0);

  const running = !paused && !open;
  const sari = useTimeline(SARI, running);
  const badem = useTimeline(BADEM, running && grumpy === null);
  const bademStep = grumpy === null ? badem.step : GRUMPY[grumpy];

  useEffect(() => {
    if (!running) return;
    function watch(event: PointerEvent) {
      if (event.pointerType !== "mouse" || performance.now() < calmUntil.current) return;
      const box = bademSpot.current?.getBoundingClientRect();
      if (!box) return;
      const distance = Math.hypot(event.clientX - (box.x + box.width / 2), event.clientY - (box.y + box.height / 2));
      if (distance < NEAR_PX) setGrumpy((current) => current ?? 0);
    }
    window.addEventListener("pointermove", watch, { passive: true });
    return () => window.removeEventListener("pointermove", watch);
  }, [running]);

  useEffect(() => {
    if (grumpy === null || !running) return;
    const timer = setTimeout(() => {
      if (grumpy + 1 < GRUMPY.length) return setGrumpy(grumpy + 1);
      calmUntil.current = performance.now() + CALM_MS;
      setGrumpy(null);
    }, GRUMPY[grumpy].ms);
    return () => clearTimeout(timer);
  }, [grumpy, running]);

  return (
    <>
      <div className="pointer-events-none fixed right-0 bottom-[env(safe-area-inset-bottom)] z-[5]">
        <PauseButton paused={paused} onToggle={() => setPaused((value) => !value)} className="pointer-events-auto absolute bottom-0 -left-9" />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Sarı ve Badem'in anı sahnesini aç"
          className="pointer-events-auto block w-32 cursor-pointer rounded-lg sm:w-48"
        >
          <svg viewBox="12 10 128 88" className="block h-auto w-full overflow-visible" aria-hidden="true">
            <image href={branch.src} x="0" y="60" width={branch.width} height={branch.height} className="pixelated" />
            <circle ref={bademSpot} cx="92" cy="45" r="12" fill="none" />
            <Bird who="sari" {...sari.step} />
            <Bird who="badem" {...bademStep} />
          </svg>
        </button>
      </div>
      {open && <BirdScene onClose={() => setOpen(false)} />}
    </>
  );
}
