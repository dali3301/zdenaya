// Çiçek matrisleri, renkler ve rastgele buket üretimi. Gül yoktur.

type FlowerKind =
  | "daisy"
  | "tulip"
  | "sunflower"
  | "lavender"
  | "hyacinth"
  | "forgetMeNot"
  | "bluebell"
  | "cosmos";

interface FlowerPalette {
  outline: string;
  primary: string;
  highlight: string;
  center: string;
  centerShade: string;
}

interface FlowerSlot {
  id: number;
  x: number;
  y: number;
  stemEndX: number;
  stemEndY: number;
  layer: "back" | "mid" | "front";
  swayDelay: string;
}

export interface PlacedFlower {
  slot: FlowerSlot;
  kind: FlowerKind;
  palette: FlowerPalette;
}

interface WrapTheme {
  backPaper: string;
  frontPaper: string;
  paperShade: string;
  paperOutline: string;
  ribbon: string;
  ribbonHighlight: string;
  sparkleA: string;
  sparkleB: string;
}

// 8 farklı piksel çiçek matrisi (Gül kesinlikle yok)
export const FLOWER_MATRICES: Record<FlowerKind, string[]> = {
  daisy: [
    "..OO.OO..",
    ".OSSOSSO.",
    "OSSP.PSSO",
    "OSPCCCPSO",
    ".OPCDCPO.",
    "OSPCCCPSO",
    "OSSP.PSSO",
    ".OSSOSSO.",
    "..OO.OO..",
  ],
  tulip: [
    ".OO.O.OO.",
    "OSSO.OSSO",
    "OPSPPPPSO",
    "OPPPPPPSO",
    "OPPPPPPPO",
    ".OPPPPPO.",
    "..OOOOO..",
  ],
  sunflower: [
    "..OOOOO..",
    ".OSSSSSO.",
    "OSSCCCSSO",
    "OSCDCDCSO",
    "OSCDCDCSO",
    "OSCDCDCSO",
    "OSSCCCSSO",
    ".OSSSSSO.",
    "..OOOOO..",
  ],
  lavender: [
    "...OO...",
    "..OSSO..",
    ".OPPPPO.",
    "..OSSO..",
    ".OPPPPO.",
    "..OSSO..",
    ".OPPPPO.",
    "..OOOO..",
  ],
  hyacinth: [
    "...OO...",
    "..OSSO..",
    ".OPSSPO.",
    "OPPPPPPO",
    ".OPSSPO.",
    "OPPPPPPO",
    ".OPPPPO.",
    "..OOOO..",
  ],
  forgetMeNot: [
    "..OO.OO..",
    ".OSSPSSO.",
    "OSPCCCPSO",
    ".OPCDCPO.",
    "OSPCCCPSO",
    ".OSSPSSO.",
    "..OO.OO..",
  ],
  bluebell: [
    "...OOO...",
    "..OSSSO..",
    ".OPPPPPO.",
    "OPPSPPPPO",
    "OP.O.O.PO",
    "O..O.O..O",
  ],
  cosmos: [
    ".OO...OO.",
    "OSSOOOSSO",
    ".OPCCCPO.",
    ".OPCDCPO.",
    ".OPCCCPO.",
    "OSSOOOSSO",
    ".OO...OO.",
  ],
};

const PALETTES_BY_KIND: Record<FlowerKind, FlowerPalette[]> = {
  daisy: [
    {
      outline: "#251c2e",
      primary: "#f1f5f9",
      highlight: "#ffffff",
      center: "#facc15",
      centerShade: "#ea580c",
    },
    {
      outline: "#2e1f2d",
      primary: "#fce7f3",
      highlight: "#ffffff",
      center: "#fbbf24",
      centerShade: "#d97706",
    },
  ],
  tulip: [
    {
      outline: "#2e1a28",
      primary: "#f472b6",
      highlight: "#fbcfe8",
      center: "#db2777",
      centerShade: "#9d174d",
    },
    {
      outline: "#2e1e1c",
      primary: "#fb923c",
      highlight: "#fed7aa",
      center: "#ea580c",
      centerShade: "#9a3412",
    },
    {
      outline: "#2e271c",
      primary: "#facc15",
      highlight: "#fef08a",
      center: "#eab308",
      centerShade: "#a16207",
    },
    {
      outline: "#261c36",
      primary: "#c084fc",
      highlight: "#e9d5ff",
      center: "#9333ea",
      centerShade: "#6b21a8",
    },
  ],
  sunflower: [
    {
      outline: "#2e2014",
      primary: "#eab308",
      highlight: "#fde047",
      center: "#78350f",
      centerShade: "#451a03",
    },
  ],
  lavender: [
    {
      outline: "#211730",
      primary: "#a78bfa",
      highlight: "#ddd6fe",
      center: "#7c3aed",
      centerShade: "#5b21b6",
    },
    {
      outline: "#1f1933",
      primary: "#818cf8",
      highlight: "#c7d2fe",
      center: "#4f46e5",
      centerShade: "#3730a3",
    },
  ],
  hyacinth: [
    {
      outline: "#1a2433",
      primary: "#38bdf8",
      highlight: "#bae6fd",
      center: "#0284c7",
      centerShade: "#0369a1",
    },
    {
      outline: "#2a1b33",
      primary: "#e879f9",
      highlight: "#f5d0fe",
      center: "#c026d3",
      centerShade: "#86198f",
    },
  ],
  forgetMeNot: [
    {
      outline: "#1a2633",
      primary: "#60a5fa",
      highlight: "#dbeafe",
      center: "#fde047",
      centerShade: "#ca8a04",
    },
  ],
  bluebell: [
    {
      outline: "#1f1c33",
      primary: "#818cf8",
      highlight: "#e0e7ff",
      center: "#6366f1",
      centerShade: "#4338ca",
    },
  ],
  cosmos: [
    {
      outline: "#301926",
      primary: "#fb7185",
      highlight: "#ffe4e6",
      center: "#fef08a",
      centerShade: "#d97706",
    },
    {
      outline: "#302119",
      primary: "#fdba74",
      highlight: "#ffedd5",
      center: "#facc15",
      centerShade: "#b45309",
    },
  ],
};

const WRAP_THEMES: WrapTheme[] = [
  {
    backPaper: "#d4a373",
    frontPaper: "#e6ccb2",
    paperShade: "#b08968",
    paperOutline: "#36261b",
    ribbon: "#f472b6",
    ribbonHighlight: "#fbcfe8",
    sparkleA: "#fef08a",
    sparkleB: "#fbcfe8",
  },
  {
    backPaper: "#a8bfa6",
    frontPaper: "#d4e3d2",
    paperShade: "#88a385",
    paperOutline: "#223021",
    ribbon: "#fbbf24",
    ribbonHighlight: "#fef08a",
    sparkleA: "#fde047",
    sparkleB: "#bae6fd",
  },
  {
    backPaper: "#c3a6cf",
    frontPaper: "#e2d0ea",
    paperShade: "#9e7ead",
    paperOutline: "#2c1d36",
    ribbon: "#38bdf8",
    ribbonHighlight: "#bae6fd",
    sparkleA: "#e9d5ff",
    sparkleB: "#fef08a",
  },
  {
    backPaper: "#dead9e",
    frontPaper: "#f2d2c7",
    paperShade: "#bd8879",
    paperOutline: "#361f1a",
    ribbon: "#a78bfa",
    ribbonHighlight: "#ddd6fe",
    sparkleA: "#fed7aa",
    sparkleB: "#fbcfe8",
  },
];

const BOUQUET_SLOTS: FlowerSlot[] = [
  { id: 1, x: 20, y: 16, stemEndX: 30, stemEndY: 48, layer: "back", swayDelay: "0s" },
  { id: 2, x: 32, y: 12, stemEndX: 32, stemEndY: 48, layer: "back", swayDelay: "0.35s" },
  { id: 3, x: 44, y: 16, stemEndX: 34, stemEndY: 48, layer: "back", swayDelay: "0.7s" },
  { id: 4, x: 15, y: 25, stemEndX: 29, stemEndY: 49, layer: "mid", swayDelay: "0.2s" },
  { id: 5, x: 26, y: 22, stemEndX: 31, stemEndY: 49, layer: "mid", swayDelay: "0.55s" },
  { id: 6, x: 38, y: 22, stemEndX: 33, stemEndY: 49, layer: "mid", swayDelay: "0.9s" },
  { id: 7, x: 49, y: 25, stemEndX: 35, stemEndY: 49, layer: "mid", swayDelay: "0.3s" },
  { id: 8, x: 21, y: 32, stemEndX: 30, stemEndY: 50, layer: "front", swayDelay: "0.65s" },
  { id: 9, x: 32, y: 30, stemEndX: 32, stemEndY: 50, layer: "front", swayDelay: "0.1s" },
  { id: 10, x: 43, y: 32, stemEndX: 34, stemEndY: 50, layer: "front", swayDelay: "0.85s" },
];

const ALL_KINDS: FlowerKind[] = [
  "daisy",
  "tulip",
  "sunflower",
  "lavender",
  "hyacinth",
  "forgetMeNot",
  "bluebell",
  "cosmos",
];

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffleArray<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateBouquet() {
  const activeKinds = shuffleArray(ALL_KINDS).slice(0, 4);

  const flowers: PlacedFlower[] = BOUQUET_SLOTS.map((slot) => {
    const pool =
      slot.layer === "front"
        ? activeKinds.filter((k) => k !== "lavender" && k !== "hyacinth")
        : activeKinds;
    const chosenPool = pool.length > 0 ? pool : activeKinds;
    const kind = pickRandom(chosenPool);
    const palette = pickRandom(PALETTES_BY_KIND[kind]);
    return { slot, kind, palette };
  });

  return {
    flowers,
    theme: pickRandom(WRAP_THEMES),
    babyBreath: [
      { x: 18, y: 20, color: "#ffffff" },
      { x: 28, y: 17, color: "#fef9c3" },
      { x: 37, y: 17, color: "#ffffff" },
      { x: 46, y: 21, color: "#fef9c3" },
      { x: 24, y: 28, color: "#ffffff" },
      { x: 40, y: 28, color: "#ffffff" },
      { x: 17, y: 33, color: "#fef9c3" },
      { x: 47, y: 33, color: "#ffffff" },
    ],
  };
}

export type Bouquet = ReturnType<typeof generateBouquet>;
