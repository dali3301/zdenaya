"use client";

// SVG harita: tıklama, sürükleme, iki parmakla ve düğmelerle yakınlaştırma.
// Yakınlaştırma durumu React state'inde tutulmaz: sürüklerken her karede yeniden çizim olmasın.
import { memo, useCallback, useEffect, useRef, type MouseEvent, type PointerEvent } from "react";

export type MapShape = { id: string; name: string; d: string; b: number[] };
export type MapData = { w: number; h: number; regions: MapShape[] };

/** Fotoğraf sayısı arttıkça ton zenginleşir. */
export const tierOf = (count: number) => (count >= 5 ? 3 : count >= 2 ? 2 : count);

const DRAG_START_PX = 6;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const Regions = memo(function Regions({ regions, counts }: { regions: MapShape[]; counts: Map<string, number> }) {
  return regions.map((region) => {
    const count = counts.get(region.id) ?? 0;
    return (
      <path key={region.id} d={region.d} data-id={region.id} data-tier={tierOf(count)} className="map-region">
        <title>{count ? `${region.name}: ${count} fotoğraf` : region.name}</title>
      </path>
    );
  });
});

type Props = {
  map: MapData;
  counts: Map<string, number>;
  selected: string | null;
  /** n değişince o bölgeye yakınlaşılır (listeden seçim). */
  focus: { id: string; n: number } | null;
  maxZoom: number;
  label: string;
  onPick: (id: string) => void;
};

export function MapCanvas({ map, counts, selected, focus, maxZoom, label, onPick }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const layer = useRef<SVGGElement>(null);
  const view = useRef({ k: 1, x: 0, y: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef({ x: 0, y: 0 });
  const moved = useRef(false);

  // Ekranda görünen alan, harita birimiyle. Kutu haritadan uzun ya da geniş olabilir.
  const frame = useCallback(() => {
    const rect = svg.current!.getBoundingClientRect();
    const unit = Math.min(rect.width / map.w, rect.height / map.h) || 1;
    const width = rect.width / unit;
    const height = rect.height / unit;
    const left = (map.w - width) / 2;
    const top = (map.h - height) / 2;
    return {
      unit,
      width,
      height,
      left,
      top,
      toMap: (clientX: number, clientY: number) => ({ x: left + (clientX - rect.left) / unit, y: top + (clientY - rect.top) / unit }),
    };
  }, [map]);

  const apply = useCallback(
    (next: { k: number; x: number; y: number }, smooth?: boolean) => {
      const { width, height, left, top } = frame();
      const k = clamp(next.k, 1, maxZoom);
      // Harita görünen alandan küçükse ortalanır, büyükse kenarından öteye sürüklenemez.
      const axis = (position: number, size: number, visible: number, edge: number) =>
        size * k <= visible ? (size - size * k) / 2 : clamp(position, edge + visible - size * k, edge);
      const x = axis(next.x, map.w, width, left);
      const y = axis(next.y, map.h, height, top);
      view.current = { k, x, y };
      const g = layer.current!;
      // smooth verilmezse (boyut değişimi) süren yakınlaşma animasyonu kesilmez.
      if (smooth !== undefined) g.style.transition = smooth ? "transform 320ms var(--ease-out)" : "none";
      g.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
      // Yakınlaşmamışken tek parmak sayfayı kaydırır; yakınlaşınca haritayı sürükler.
      svg.current!.style.touchAction = k > 1.01 ? "none" : "pan-y";
      svg.current!.dataset.zoomed = String(k > 1.01);
    },
    [frame, map, maxZoom],
  );

  const zoom = useCallback(
    (factor: number, at: { x: number; y: number }, smooth: boolean) => {
      const { k, x, y } = view.current;
      const next = clamp(k * factor, 1, maxZoom);
      apply({ k: next, x: at.x - ((at.x - x) * next) / k, y: at.y - ((at.y - y) * next) / k }, smooth);
    },
    [apply, maxZoom],
  );

  useEffect(() => {
    const element = svg.current!;
    // Harita kaldırılırken gelen son bildirimde svg artık yoktur.
    const observer = new ResizeObserver(() => {
      if (svg.current) apply(view.current);
    });
    observer.observe(element);
    // Sade tekerlek sayfayı kaydırır; Ctrl/⌘ ile (ya da dokunmatik yüzeyde kıstırarak) harita yakınlaşır.
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      zoom(Math.exp(-clamp(event.deltaY, -50, 50) / 100), frame().toMap(event.clientX, event.clientY), false);
    };
    element.addEventListener("wheel", wheel, { passive: false });
    return () => {
      observer.disconnect();
      element.removeEventListener("wheel", wheel);
    };
  }, [apply, frame, zoom]);

  useEffect(() => {
    const region = focus && map.regions.find((item) => item.id === focus.id);
    if (!region) return;
    const [x0, y0, x1, y1] = region.b;
    const k = clamp(Math.min(map.w / ((x1 - x0) * 3 || 1), map.h / ((y1 - y0) * 3 || 1)), 1, maxZoom * 0.75);
    apply({ k, x: map.w / 2 - ((x0 + x1) / 2) * k, y: map.h / 2 - ((y0 + y1) / 2) * k }, true);
  }, [focus, map, maxZoom, apply]);

  function down(event: PointerEvent) {
    if (pointers.current.size >= 2 || (event.pointerType === "mouse" && event.button !== 0)) return;
    if (pointers.current.size === 0) {
      moved.current = false;
      start.current = { x: event.clientX, y: event.clientY };
    }
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }

  function move(event: PointerEvent<SVGSVGElement>) {
    const before = pointers.current.get(event.pointerId);
    if (!before) return;
    const after = { x: event.clientX, y: event.clientY };
    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1];

    if (!other && !moved.current) {
      if (Math.hypot(after.x - start.current.x, after.y - start.current.y) < DRAG_START_PX) return;
    }
    moved.current = true;
    // Yakalama ancak sürükleme başlayınca yapılır, yoksa tıklama bölgeye ulaşmaz.
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, after);

    const { toMap, unit } = frame();
    if (other) {
      const distance = (p: { x: number; y: number }) => Math.hypot(p.x - other.x, p.y - other.y) || 1;
      const middle = (p: { x: number; y: number }) => toMap((p.x + other.x) / 2, (p.y + other.y) / 2);
      const from = middle(before);
      const to = middle(after);
      const { k, x, y } = view.current;
      const next = clamp((k * distance(after)) / distance(before), 1, maxZoom);
      apply({ k: next, x: to.x - ((from.x - x) * next) / k, y: to.y - ((from.y - y) * next) / k }, false);
    } else {
      const { k, x, y } = view.current;
      apply({ k, x: x + (after.x - before.x) / unit, y: y + (after.y - before.y) / unit }, false);
    }
  }

  const up = (event: PointerEvent) => void pointers.current.delete(event.pointerId);

  function click(event: MouseEvent) {
    // Sürüklemenin sonunda gelen tıklama seçim sayılmaz.
    if (moved.current) return;
    const id = (event.target as Element).getAttribute("data-id");
    if (id) onPick(id);
  }

  const centre = { x: map.w / 2, y: map.h / 2 };
  const active = selected ? map.regions.find((region) => region.id === selected) : undefined;

  return (
    <div>
      <svg
        ref={svg}
        viewBox={`0 0 ${map.w} ${map.h}`}
        className="map-svg"
        role="img"
        aria-label={label}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        // Fare tuşu harita dışında bırakılırsa parmak listede takılı kalmasın.
        onPointerLeave={up}
        onClick={click}
      >
        <g ref={layer} className="map-layer">
          <Regions regions={map.regions} counts={counts} />
          {/* Seçili bölgenin kenarı en üste çizilir: komşular üstünü örtmesin. */}
          {active && <path key={active.id} d={active.d} className="map-selected" />}
        </g>
      </svg>
      {/* Düğmeler haritanın altında: telefonda doğu illerinin üstünü örtmesin. */}
      <div className="flex justify-end gap-1 p-2">
        <button type="button" className="map-control" aria-label="Yakınlaştır" onClick={() => zoom(1.7, centre, true)}>
          <ControlIcon d="M12 6v12M6 12h12" />
        </button>
        <button type="button" className="map-control" aria-label="Uzaklaştır" onClick={() => zoom(1 / 1.7, centre, true)}>
          <ControlIcon d="M6 12h12" />
        </button>
        <button type="button" className="map-control" aria-label="Görünümü sıfırla" onClick={() => apply({ k: 1, x: 0, y: 0 }, true)}>
          <ControlIcon d="M5 12a7 7 0 1 0 2.5-5.4M7 3v4h4" />
        </button>
      </div>
    </div>
  );
}

function ControlIcon({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
