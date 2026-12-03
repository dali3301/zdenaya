// Sürekli dönen hareketler için durdur/oynat düğmesi.
export function PauseButton({ paused, onToggle, className = "" }: { paused: boolean; onToggle: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={paused ? "Kuşları oynat" : "Kuşları durdur"}
      className={`flex size-11 cursor-pointer items-center justify-center rounded-full text-sis/55 hover:text-kandil ${className}`}
    >
      <svg viewBox="0 0 12 12" className="size-3" fill="currentColor" aria-hidden="true">
        {paused ? <path d="M3 1l8 5-8 5z" /> : <path d="M2 1h3v10H2zM7 1h3v10H7z" />}
      </svg>
    </button>
  );
}
