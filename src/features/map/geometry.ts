// "Bu nokta hangi bölgenin içinde?" sorusu. Sınırlar SVG yolundan okunur.
type Shape = { id: string; d: string };
type Point = [number, number];

const cache = new WeakMap<Shape, Point[][]>();

function rings(shape: Shape) {
  let result = cache.get(shape);
  if (!result) {
    result = shape.d.split("Z").flatMap((part) => {
      const n = part.match(/-?\d+(\.\d+)?/g);
      if (!n) return [];
      return [Array.from({ length: n.length / 2 }, (_, i): Point => [Number(n[2 * i]), Number(n[2 * i + 1])])];
    });
    cache.set(shape, result);
  }
  return result;
}

// Noktadan sağa çizilen ışın sınırı tek sayıda kesiyorsa nokta içeridedir (delikler de böyle çıkar).
function contains(shape: Shape, [x, y]: Point) {
  let inside = false;
  for (const ring of rings(shape)) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, ay] = ring[i];
      const [bx, by] = ring[j];
      if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) inside = !inside;
    }
  }
  return inside;
}

export const regionAt = (shapes: Shape[], point: Point) => shapes.find((shape) => contains(shape, point))?.id ?? null;

export function nearestRegion(shapes: Shape[], [x, y]: Point, margin: number) {
  let best: string | null = null;
  let bestDistance = margin;
  for (const shape of shapes) {
    for (const ring of rings(shape)) {
      for (const [px, py] of ring) {
        const distance = Math.hypot(px - x, py - y);
        if (distance < bestDistance) [best, bestDistance] = [shape.id, distance];
      }
    }
  }
  return best;
}
