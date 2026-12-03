"use client";

// Ali, Zeynep'e her seferinde farklı bir buket uzatıyor. Sahneye tıklamak yeni buket üretir.
// Karakterler couple.png'den kesilen katmanlardır; yalnızca Ali'nin uzanan kolu çizilmiştir.
import { useState, type ReactNode } from "react";
import { FLOWER_MATRICES, generateBouquet, type Bouquet, type PlacedFlower } from "./bouquet-data";
import ali from "./bouquet-ali.png";
import arm from "./bouquet-arm.png";
import hand from "./bouquet-hand.png";
import zeynep from "./bouquet-zeynep.png";
import "./BouquetScene.css";

/** Buketin bir pikseli, karakter görselindeki bir piksel kareyle (5 birim) aynıdır. */
const BOUQUET_AT = "translate(275 30) scale(5)";
const ZEYNEP_SHIFT = 175;
/** Bel hizası: sevinirken yalnızca bunun üstü bir piksel zıplar, oturduğu yer oynamaz. */
const WAIST = 385;
/** 7x6 piksellik kalp. */
const HEART = "M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z";

const px = (x: number, y: number, w: number, h: number, fill: string, key?: string) => (
  <rect key={key} x={x} y={y} width={w} height={h} fill={fill} />
);

function stem({ slot }: PlacedFlower): ReactNode[] {
  const [x0, y0, x1, y1] = [slot.x, slot.y + 2, slot.stemEndX, slot.stemEndY];
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = steps === 0 ? 0 : i / steps;
    const color = i % 3 === 0 ? "#386641" : "#6a994e";
    return px(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), 1, 1, color, `s${slot.id}-${i}`);
  });
}

function head({ slot, kind, palette }: PlacedFlower): ReactNode[] {
  const matrix = FLOWER_MATRICES[kind];
  const left = Math.round(slot.x - matrix[0].length / 2);
  const top = Math.round(slot.y - matrix.length / 2);
  const colors: Record<string, string> = {
    O: palette.outline,
    P: palette.primary,
    S: palette.highlight,
    C: palette.center,
    D: palette.centerShade,
  };
  return matrix.flatMap((row, r) =>
    [...row].flatMap((key, c) => (colors[key] ? [px(left + c, top + r, 1, 1, colors[key], `${r}-${c}`)] : [])),
  );
}

function BouquetArt({ bouquet: { flowers, theme, babyBreath } }: { bouquet: Bouquet }) {
  return (
    <g transform={BOUQUET_AT} shapeRendering="crispEdges">
      {/* Parıltılar */}
      <g className="pixel-sparkle" fill={theme.sparkleA}>
        <path d="M10 11h1v1h1v1h-1v1h-1v-1H9v-1h1z" />
      </g>
      <g className="pixel-sparkle" style={{ animationDelay: "0.8s" }} fill={theme.sparkleB}>
        <path d="M53 14h1v1h1v1h-1v1h-1v-1h-1v-1h1z" />
      </g>
      <g className="pixel-sparkle" style={{ animationDelay: "1.5s" }}>
        {px(55, 34, 1, 1, theme.sparkleA)}
        {px(8, 31, 1, 1, theme.sparkleB)}
      </g>

      {/* Kâğıdın arka kanadı ve yapraklar */}
      <polygon points="14,33 32,19 50,33 42,53 22,53" fill={theme.backPaper} stroke={theme.paperOutline} />
      <path d="M14 30h3v2h-3zM47 30h3v2h-3z" fill="#386641" />
      <path d="M13 29h2v2h-2zM49 29h2v2h-2zM24 20h2v3h-2zM38 20h2v3h-2z" fill="#6a994e" />

      {flowers.map(stem)}
      {babyBreath.map((dot) => (
        <g key={`${dot.x}-${dot.y}`}>
          {px(dot.x, dot.y, 1, 1, dot.color)}
          {px(dot.x + 1, dot.y + 1, 1, 1, "#a7c957")}
        </g>
      ))}
      {flowers.map((flower) => (
        <g key={flower.slot.id} className="flower-head-bob" style={{ animationDelay: flower.slot.swayDelay }}>
          {head(flower)}
        </g>
      ))}

      {/* Ön külah, sap uçları, kurdele */}
      <polygon points="16,37 32,43 48,37 39,68 25,68" fill={theme.frontPaper} stroke={theme.paperOutline} />
      <polygon points="32,43 48,37 39,68 32,68" fill={theme.paperShade} opacity="0.45" />
      <path d="M28 68h2v3h-2zM34 68h2v3h-2z" fill="#386641" />
      <path d="M31 68h2v4h-2z" fill="#6a994e" />
      <path d="M26 52h12v2H26zM24 50h4v4h-4zM36 50h4v4h-4zM28 54h2v5h-2zM27 58h2v3h-2zM34 54h2v5h-2zM35 58h2v3h-2z" fill={theme.ribbon} />
      <path d="M25 51h2v2h-2zM37 51h2v2h-2zM30 51h4v4h-4z" fill={theme.ribbonHighlight} />
    </g>
  );
}

/** Buket gelince Zeynep'in başının üstünde beliren kalpler ve parıltı. */
function Reaction() {
  return (
    <g shapeRendering="crispEdges">
      {[
        { at: "translate(505 15) scale(7)", delay: "0.8s" },
        { at: "translate(715 40) scale(5)", delay: "1.05s" },
        { at: "translate(625 -45) scale(5)", delay: "1.3s" },
      ].map(({ at, delay }) => (
        <g key={at} transform={at}>
          <g className="love-heart" style={{ animationDelay: delay }}>
            <path d={HEART} fill="#f472b6" stroke="#140f1a" strokeWidth="1" paintOrder="stroke" />
            <path d="M1 1h1v2H1z" fill="#fbcfe8" />
          </g>
        </g>
      ))}
      <g transform="translate(750 120) scale(5)">
        <path className="love-heart" style={{ animationDelay: "0.95s" }} fill="#fef08a" d="M2 0h1v2h2v1H3v2H2V3H0V2h2z" />
      </g>
    </g>
  );
}

/** Rastgele içerik yalnızca tarayıcıda üretilmeli: bu bileşen BouquetLoader üzerinden yüklenir. */
export function BouquetScene() {
  const [{ bouquet, round }, setState] = useState(() => ({ bouquet: generateBouquet(), round: 0 }));
  const [paused, setPaused] = useState(false);
  const zeynepImage = <image href={zeynep.src} width={zeynep.width} height={zeynep.height} />;

  return (
    <div className="bouquet-scene" data-paused={paused || undefined}>
      <button
        type="button"
        className="bouquet-corner-btn bouquet-toggle-btn"
        onClick={() => setPaused((value) => !value)}
        aria-label="Animasyonu durdur"
        aria-pressed={paused}
      >
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className="bouquet-corner-icon" fill="currentColor" aria-hidden="true">
          {paused ? <path d="M3 2l7 4-7 4z" /> : <path d="M2 2h3v8H2zM7 2h3v8H7z" />}
        </svg>
      </button>

      <button
        type="button"
        className="bouquet-canvas-btn"
        onClick={() => setState((state) => ({ bouquet: generateBouquet(), round: state.round + 1 }))}
        aria-label="Yeni çiçek buketi"
      >
        <svg viewBox="80 -60 710 665" className="bouquet-picture" aria-hidden="true">
          {/* Oturdukları ahşap bank (karakterlerin arkasında kalır) */}
          <g shapeRendering="crispEdges">
            <path d="M110 425h650v50H110z" fill="#140f1a" />
            <path d="M115 430h640v40H115z" fill="#6b4a3c" />
            <path d="M115 430h640v10H115z" fill="#8d6550" />
            <path d="M115 460h640v10H115z" fill="#4c342c" />
            <path d="M125 475h25v120h-25zM720 475h25v120h-25z" fill="#4c342c" stroke="#140f1a" strokeWidth="5" />
          </g>

          {/* key değişince buket yeniden uzatılır, Zeynep yeniden sevinir */}
          <g key={round}>
            {/* Kol, Ali'nin tişörtünün arkasında; buket ve yumruk önünde. İkisi birlikte kayar. */}
            <g className="bouquet-offer">
              <image href={arm.src} width={arm.width} height={arm.height} className="pixelated" />
            </g>
            <image href={ali.src} width={ali.width} height={ali.height} />
            <g className="bouquet-offer">
              <BouquetArt bouquet={bouquet} />
              <image href={hand.src} width={hand.width} height={hand.height} className="pixelated" />
            </g>

            <g transform={`translate(${ZEYNEP_SHIFT} 0)`}>
              {zeynepImage}
              <g className="zeynep-joy">
                <svg x="0" y="0" width={zeynep.width} height={WAIST} viewBox={`0 0 ${zeynep.width} ${WAIST}`}>
                  {zeynepImage}
                </svg>
              </g>
            </g>
            <Reaction />
          </g>
        </svg>
      </button>
    </div>
  );
}
