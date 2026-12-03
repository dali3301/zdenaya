"use client";

// Büyük anı sahnesi: tül perde, su birikintisi, ince belli çay ve havuç.
// Sarı uçar, perdeye tırmanır, banyo yapar; Badem zıplar, havuç kemirir, suya ayağını değdirir.
import { useState, type MouseEvent } from "react";
import { Icon } from "@/components/icons";
import { useModal } from "@/components/use-modal";
import { Bird } from "./Bird";
import carrot from "./carrot.png";
import { PauseButton } from "./PauseButton";
import background from "./scene.png";
import { repeat, script, useTimeline, type Step } from "./timeline";

const fly = (frame: string, x: number, y: number): Step => ({ frame, x, y, ms: 150 });
const climb = (frame: string, y: number): Step => ({ frame, y, ms: 300 });
const splash: Step[] = [
  { frame: "bath1", ms: 150 },
  { frame: "bath2", ms: 160 },
];
const shake: Step[] = [
  { frame: "g_fluff", ms: 220 },
  { frame: "g_idle", ms: 130 },
];

const SARI = script({ x: 76, y: 133, flip: false }, [
  { frame: "g_idle", ms: 600, x: 76, y: 133, flip: false },
  { frame: "g_chat", ms: 160 },
  { frame: "g_idle", ms: 120 },
  { frame: "g_chat", ms: 160 },
  { frame: "g_idle", ms: 500 },
  { frame: "g_crouch", ms: 240 },
  // perdeye uçuş
  { ...fly("fly1", 76, 112), flip: true },
  fly("fly2", 72, 94),
  fly("fly3", 68, 82),
  fly("fly1", 64, 78),
  // tırmanış
  climb("climb1", 76),
  climb("climb2", 70),
  climb("climb1", 64),
  climb("climb2", 58),
  climb("climb1", 52),
  { frame: "climb2", ms: 900, y: 48 },
  ...repeat(2, [
    { frame: "climb1", ms: 280 },
    { frame: "climb2", ms: 280 },
  ]),
  // suya iniş
  { ...fly("fly1", 70, 56), flip: false },
  fly("fly2", 86, 70),
  fly("fly3", 102, 94),
  fly("fly1", 114, 118),
  fly("fly3", 120, 136),
  // banyo
  ...repeat(7, splash),
  ...repeat(2, shake),
  ...repeat(6, splash),
  { frame: "g_chat", ms: 220 },
  { frame: "g_idle", ms: 300 },
  ...repeat(3, shake),
  { frame: "g_hop", ms: 200, x: 98, y: 126 },
  { frame: "g_idle", ms: 300, x: 76, y: 133 },
  { frame: "g_look", ms: 800 },
  { frame: "g_idle", ms: 500 },
  { frame: "g_ball", ms: 2400 },
]);

/** Badem'in kısa pıtırtılı zıplaması: havaya, sonra yere. */
const hop = (from: number, to: number): Step[] => [
  { frame: "g_hop", ms: 130, x: (from + to) / 2, y: 129 },
  { frame: "g_crouch", ms: 170, x: to, y: 135 },
];
const nibble: Step[] = [
  { frame: "g_eat1", ms: 230 },
  { frame: "g_eat2", ms: 210 },
];

const BADEM = script({ x: 214, y: 135, flip: true }, [
  { frame: "g_idle", ms: 900, x: 214, y: 135 },
  { frame: "g_look", ms: 700 },
  ...hop(214, 206),
  ...hop(206, 199),
  ...repeat(7, nibble),
  { frame: "g_idle", ms: 700 },
  ...repeat(5, nibble),
  { frame: "g_blink", ms: 250 },
  ...hop(199, 187),
  ...hop(187, 175),
  { frame: "g_idle", ms: 600 },
  // yalnızca ayağını değdirir
  { frame: "g_dip", ms: 1100 },
  { frame: "g_recoil", ms: 450 },
  { frame: "g_dip", ms: 700 },
  { frame: "g_squawk", ms: 300 },
  { frame: "g_recoil", ms: 200 },
  { frame: "g_squawk", ms: 340 },
  { frame: "g_idle", ms: 700 },
  { frame: "g_idle", ms: 120, flip: false },
  ...hop(175, 195),
  ...hop(195, 214),
  { frame: "g_idle", ms: 400, flip: true },
  { frame: "g_ball", ms: 3200 },
]);

const FIRST_BITE = BADEM.findIndex((step) => step.frame === "g_eat2");

export function BirdScene({ onClose }: { onClose: () => void }) {
  const dialog = useModal();
  const [paused, setPaused] = useState(false);
  const sari = useTimeline(SARI, !paused);
  const badem = useTimeline(BADEM, !paused);
  const bathing = sari.step.frame.startsWith("bath");

  const close = () => dialog.current?.close();

  // Dışına tıklayınca kapanır. Safari "closedby" bilmediği için elle denetlenir.
  function closeOutside(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const box = event.currentTarget.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) close();
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={closeOutside}
      aria-labelledby="kus-sahnesi"
      data-paused={paused || undefined}
      className="m-auto w-[min(96vw,64rem,132dvh)] max-w-none overscroll-contain rounded-2xl border border-sis/15 bg-gece p-0 text-sis backdrop:bg-black/80"
    >
      <div className="flex items-center justify-between gap-2 py-1 pr-1 pl-4">
        <h1 id="kus-sahnesi" className="font-display text-lg">
          Sarı ve Badem
        </h1>
        <div className="flex">
          <PauseButton paused={paused} onToggle={() => setPaused((value) => !value)} />
          <button
            type="button"
            onClick={close}
            aria-label="Kapat"
            autoFocus
            className="flex size-11 cursor-pointer items-center justify-center rounded-full hover:text-kandil"
          >
            <Icon name="close" />
          </button>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${background.width} ${background.height}`}
        className="block h-auto w-full"
        role="img"
        aria-label="Sarı tül perdeye tırmanıp su birikintisinde yıkanıyor; Badem havuç kemirip suya ayağını değdiriyor. Yanlarında buharı tüten ince belli bir çay."
      >
        <image href={background.src} width={background.width} height={background.height} className="pixelated" />

        {/* Çayın buharı */}
        <g fill="none" stroke="#ede9f0" strokeWidth="1.5" shapeRendering="crispEdges">
          <path className="pixel-steam" d="M215 87q-4-4 0-8t0-8" />
          <path className="pixel-steam" style={{ animationDelay: "-0.8s" }} d="M221 86q4-5 0-9t0-9" />
          <path className="pixel-steam" style={{ animationDelay: "-1.6s" }} d="M227 87q-3-4 0-7t0-7" />
        </g>

        {/* Havuç; ilk ısırıktan sonra ucu eksilir. Aynalanır: ısırık Badem'in tarafında kalsın. */}
        <g transform="translate(187 123) scale(-1 1)">
          <svg width="24" height="14" viewBox={`${badem.index >= FIRST_BITE ? 24 : 0} 0 24 14`}>
            <image href={carrot.src} width={carrot.width} height={carrot.height} className="pixelated" />
          </svg>
        </g>
        {badem.step.frame === "g_eat2" && <path d="M185 133h2v2h-2zM180 138h2v2h-2zM190 137h1v1h-1z" fill="#ffb45e" />}

        <Bird who="badem" {...badem.step} glideMs={paused ? undefined : 130} />
        <Bird who="sari" {...sari.step} glideMs={paused ? undefined : 150} />

        {/* Banyo: suyun ön yüzü Sarı'nın altını örter, sıçrayan damlalar görünür. */}
        {bathing && (
          <>
            <path d="M100 135q24-5 48 0q0 9-24 9t-24-9z" fill="#8ccbe0" opacity="0.88" />
            <path d="M106 137h14v1h-14zM130 140h12v1h-12z" fill="#dff3fa" />
          </>
        )}
        {sari.step.frame === "bath2" && (
          <path
            d="M94 118h3v3h-3zM100 106h2v2h-2zM90 130h2v2h-2zM150 112h3v3h-3zM158 124h2v2h-2zM146 100h2v2h-2zM108 98h2v3h-2zM139 128h3v2h-3zM104 128h3v2h-3zM162 108h2v2h-2z"
            fill="#bfe6f4"
          />
        )}
        {badem.step.frame === "g_dip" && (
          <g fill="none" stroke="#dff3fa">
            <ellipse cx="154" cy="138" rx="7" ry="2.5" />
            <ellipse cx="154" cy="138" rx="13" ry="4.5" opacity="0.6" />
          </g>
        )}
      </svg>
    </dialog>
  );
}
