// Kuşların hareketleri "adım listesi" olarak yazılır: hangi kare, kaç milisaniye, nerede.
import { useEffect, useState } from "react";
import type { Pose } from "./Bird";

export type Step = { frame: string; ms: number } & Partial<Omit<Pose, "frame">>;
export type FullStep = Pose & { ms: number };

/** Yazılmayan konum ve yön bir önceki adımdan devralınır. */
export function script(start: Omit<Pose, "frame">, steps: Step[]): FullStep[] {
  let last = start;
  return steps.map((step) => {
    const full = { ...last, ...step };
    last = full;
    return full;
  });
}

/** Aynı küçük diziyi arka arkaya tekrarlar. */
export const repeat = (times: number, steps: Step[]) => Array.from({ length: times }, () => steps).flat();

/** Listeyi sırayla ve başa sararak oynatır. running false iken olduğu karede bekler. */
export function useTimeline(steps: FullStep[], running: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % steps.length), steps[index].ms);
    return () => clearTimeout(timer);
  }, [steps, index, running]);

  return { step: steps[index], index };
}
