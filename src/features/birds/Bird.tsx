// Tek bir muhabbet kuşu: kare şeridinden (sprite sheet) istenen kareyi gösterir.
import sheet from "./frames.json";
import badem from "./badem.png";
import sari from "./sari.png";

const SHEETS = { sari, badem };

export type Pose = { frame: string; x: number; y: number; flip: boolean };

type Props = Pose & {
  who: keyof typeof SHEETS;
  /** Verilirse yeni konuma bu sürede kayarak gider. */
  glideMs?: number;
};

export function Bird({ who, frame, x, y, flip, glideMs }: Props) {
  const index = Math.max(0, sheet.frames.indexOf(frame));
  return (
    <g style={{ transform: `translate(${x}px, ${y}px)`, transition: glideMs ? `transform ${glideMs}ms linear` : undefined }}>
      <g transform={flip ? "scale(-1 1)" : undefined}>
        {/* x/y: ayakların bastığı nokta (0,0) olacak şekilde kaydırılır. */}
        <svg
          x={-sheet.anchorX}
          y={-sheet.anchorY}
          width={sheet.width}
          height={sheet.height}
          viewBox={`${index * sheet.width} 0 ${sheet.width} ${sheet.height}`}
        >
          <image href={SHEETS[who].src} width={sheet.width * sheet.frames.length} height={sheet.height} className="pixelated" />
        </svg>
      </g>
    </g>
  );
}
