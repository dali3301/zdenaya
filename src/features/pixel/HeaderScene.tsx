// Üst menünün sol köşesi: Ali eski tip körüklü makineyle Zeynep'in fotoğrafını çekiyor.
// header-scene.png onaylı karakter görselinden üretildi; yüzler ve saçlar birebir aynıdır,
// yalnızca kollar, eller (Zeynep'in saç tutan ve beldeki eli) ve fotoğraf makinesi eklendi.
import scene from "./header-scene.png";

/** Flaş camının görsel üzerindeki merkezi. */
const FLASH = { x: 217, y: 217 };

export function HeaderScene({ className }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${scene.width} ${scene.height}`} className={className} aria-hidden="true">
      <image href={scene.src} width={scene.width} height={scene.height} />
      {/* Flaş: sayfa açılınca iki kez, üzerine gelince veya dokununca yeniden patlar. */}
      <g className="pixel-flash" transform={`translate(${FLASH.x} ${FLASH.y})`}>
        <circle r="75" fill="url(#flash-glow)" />
        <path d="M-10-55h20v35h-20zM-10 20h20v35h-20zM-55-10h35v20h-35zM20-10h35v20H20zM-20-20h40v40h-40z" fill="#fff6d6" />
        <path d="M-40-40h15v15h-15zM25-40h15v15H25zM-40 25h15v15h-15zM25 25h15v15H25z" fill="#f2b35a" />
      </g>
      <defs>
        <radialGradient id="flash-glow">
          <stop offset="0" stopColor="#fff6d6" stopOpacity="0.8" />
          <stop offset="1" stopColor="#fff6d6" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}
