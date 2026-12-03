// Giriş kutusunun üstünde oturan Ali (solda) ve Zeynep (sağda).
// Karakterler onaylanan referans görselin kendisidir (arka planı ayıklanmış couple.png);
// burada yalnızca bacak parçaları ayrılıp hareket ettirilir.
import couple from "./couple.png";

/** Bir ayak sallama turu (saniye). İki ayak yarım tur farkla hareket eder. */
const SECONDS = 1.4;

/** Dizlerin altından kesme çizgisi. Üst katman 15 piksel aşağı taşar; ayak kalkınca boşluk görünmez. */
const KNEE = 440;

type Box = { x: number; y: number; width: number; height: number };

/** Görselin yalnızca verilen dikdörtgenini, yerinden oynatmadan gösterir. */
function Slice({ x, y, width, height }: Box) {
  return (
    <svg x={x} y={y} width={width} height={height} viewBox={`${x} ${y} ${width} ${height}`}>
      <image href={couple.src} width={couple.width} height={couple.height} />
    </svg>
  );
}

type Leg = {
  /** Bacağın sol ve sağ sınırı. */
  from: number;
  to: number;
  /** Ayak ucunun sınırı ve ayakkabının üst hizası. */
  toeFrom: number;
  toeTo: number;
  shoeTop: number;
  /** Turun ne kadar ilerisinden başladığı (0-1). */
  phase: number;
};

const LEGS: Leg[] = [
  { from: 130, to: 238, toeFrom: 200, toeTo: 238, shoeTop: 562, phase: 0 },
  { from: 238, to: 350, toeFrom: 303, toeTo: 350, shoeTop: 562, phase: 0.5 },
  { from: 380, to: 464, toeFrom: 380, toeTo: 420, shoeTop: 553, phase: 0.25 },
  { from: 464, to: 550, toeFrom: 464, toeTo: 497, shoeTop: 566, phase: 0.75 },
];

function SwingingLeg({ from, to, toeFrom, toeTo, shoeTop, phase }: Leg) {
  const style = { animationDuration: `${SECONDS}s`, animationDelay: `${-phase * SECONDS}s` };
  const toeOnRight = toeTo === to;
  const restFrom = toeOnRight ? from : toeTo;
  const restTo = toeOnRight ? toeFrom : to;

  return (
    <g className="pixel-foot" style={style}>
      <Slice x={from} y={KNEE} width={to - from} height={shoeTop - KNEE} />
      <Slice x={restFrom} y={shoeTop} width={restTo - restFrom} height={couple.height - shoeTop} />
      <g className="pixel-toe" style={style}>
        <Slice x={toeFrom} y={shoeTop} width={toeTo - toeFrom} height={couple.height - shoeTop} />
      </g>
    </g>
  );
}

export function LoginScene() {
  return (
    <svg
      viewBox={`0 0 ${couple.width} ${couple.height}`}
      className="block h-auto w-full"
      role="img"
      aria-label="Yan yana oturup gülümseyen ve ayaklarını sallayan iki piksel figür"
    >
      {/* Dizlerin kutuya düşürdüğü gölge. */}
      <path d="M130 435h200v40H130zM380 435h160v40H380z" fill="#0d0912" opacity="0.28" />
      {/* Bacaklar önce çizilir: üst katman paçanın başlangıcını örter. */}
      {LEGS.map((leg) => (
        <SwingingLeg key={leg.from} {...leg} />
      ))}
      <Slice x={0} y={0} width={couple.width} height={KNEE + 15} />
    </svg>
  );
}
