// Gün sayısı 3x5 piksellik rakamlarla çizilir.
const DIGITS = ["111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001", "111100111001111", "111100111101111", "111001001001001", "111101111101111", "111101111001111"];

export function PixelNumber({ value, className }: { value: number; className?: string }) {
  const digits = [...String(value)];
  const width = digits.length * 4 - 1;
  return (
    <>
      <svg viewBox={`0 0 ${width} 5`} width={width * 4} height={20} shapeRendering="crispEdges" fill="currentColor" aria-hidden="true" className={className}>
        {digits.map((digit, place) =>
          [...DIGITS[Number(digit)]].map((on, i) => (on === "1" ? <rect key={`${place}-${i}`} x={place * 4 + (i % 3)} y={Math.floor(i / 3)} width="1" height="1" /> : null)),
        )}
      </svg>
      <span className="sr-only">{value}</span>
    </>
  );
}
