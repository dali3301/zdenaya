// Z ∞ A logosu. "imza": giriş ekranının köşesi (kontur çizgili). "mini": üst menü (dolu ve sade).
import { useId } from "react";

// Koordinatlar design/logo-referans.jpg üzerinden alındı.
const Z =
  "M534 405H744L596 690H700C728 686 742 668 748 643C756 642 755 650 753 660L742 713H517L670 424H570C545 428 534 445 529 470C522 474 521 466 523 455Z";
const A =
  "M1334 399H1346L1457 678C1468 700 1482 706 1502 708V715H1416V708C1432 704 1430 694 1424 678L1381 574H1294L1262 658C1252 690 1252 704 1274 708V715H1182V708C1212 706 1220 690 1232 662ZM1333 458L1300 556H1373Z";
// Sonsuz işareti ve harflere bağlanan iki ince kol kalın çizgi olarak çizilir.
const LOOP =
  "M996 556C954 510 920 475 870 475C820 475 786 512 786 556C786 606 824 645 872 645C924 645 960 598 996 556C1032 514 1070 473 1124 473C1178 473 1212 512 1212 556C1212 602 1176 642 1128 642C1074 642 1038 604 996 556";
const TAILS = "M658 551C715 545 745 515 800 495M1180 625C1215 612 1240 592 1275 587";

export function Logo({ variant, className }: { variant: "imza" | "mini"; className?: string }) {
  const id = useId();
  const paint = `url(#${id})`;

  const shapes = (color: string, extra: number) => (
    <g stroke={color} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={LOOP} strokeWidth={26 + extra} />
      <path d={TAILS} strokeWidth={8 + extra} />
      <path d={Z + A} fill={color} fillRule="evenodd" strokeWidth={extra} />
    </g>
  );

  return (
    <svg viewBox="500 380 1025 355" role="img" aria-label="Z ∞ A" className={className}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="500" y1="0" x2="1525" y2="0">
          <stop offset="0.45" style={{ stopColor: "var(--color-kandil)" }} />
          <stop offset="0.62" style={{ stopColor: "var(--color-gul)" }} />
          <stop offset="0.72" style={{ stopColor: "var(--color-kandil)" }} />
          <stop offset="0.95" style={{ stopColor: "var(--color-gul)" }} />
        </linearGradient>
      </defs>
      {variant === "imza" ? (
        // Renkli kalın katmanın üstüne zemin renginde katman: geriye yalnızca kontur kalır.
        <>
          {shapes(paint, 18)}
          {shapes("var(--color-gece)", 0)}
        </>
      ) : (
        shapes(paint, 8)
      )}
    </svg>
  );
}
