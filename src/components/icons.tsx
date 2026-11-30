// Aynı çizgi kalınlığında küçük ikonlar. Yazı karakteri (× ‹ ›) her cihazda farklı görünür.
const paths = {
  close: "M6 6l12 12M18 6L6 18",
  prev: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
