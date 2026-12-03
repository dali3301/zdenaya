// Harita verisini bir kez üretir: npm run build:map
// Girdi: world-atlas paketi (Natural Earth) ve design/kaynak/tur-adm1.geojson
// (geoBoundaries TUR ADM1, sadeleştirilmiş: https://www.geoboundaries.org/api/current/gbOpen/TUR/ADM1/).
// Çıktı: src/features/map/data/*.json. Sitede harita kütüphanesi ve dış istek yoktur.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { geoArea, geoEqualEarth, geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import { topology } from "topojson-server";
import { presimplify, quantile, simplify, sphericalTriangleArea } from "topojson-simplify";

/* eslint-disable @typescript-eslint/no-explicit-any -- topojson tipleri bu tek seferlik betik için gereksiz */
const require = createRequire(import.meta.url);
const OUT = "src/features/map/data";
const WIDTH = 1000;

type Region = { id: string; name: string; d: string; b: number[] };

const round = (n: number) => Math.round(n * 10) / 10;
const polygons = (geometry: any): number[][][][] =>
  !geometry ? [] : geometry.type === "Polygon" ? [geometry.coordinates] : geometry.type === "MultiPolygon" ? geometry.coordinates : [];

/** En büyük parçanın sınır kutusu: "bu yere yakınlaş" için. Denizaşırı parçalar kutuyu şişirmez. */
function mainBox(d: string) {
  let best = [0, 0, 0, 0];
  let bestArea = -1;
  for (const ring of d.split("Z")) {
    const n = ring.match(/-?\d+(\.\d+)?/g)?.map(Number);
    if (!n) continue;
    const xs = n.filter((_, i) => i % 2 === 0);
    const ys = n.filter((_, i) => i % 2 === 1);
    const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    const area = (box[2] - box[0]) * (box[3] - box[1]);
    if (area > bestArea) [best, bestArea] = [box, area];
  }
  return best;
}

const projectionInfo = (projection: any) => {
  const [tx, ty] = projection.translate();
  return { s: projection.scale(), tx, ty };
};

function buildTurkey() {
  const source = JSON.parse(readFileSync("design/kaynak/tur-adm1.geojson", "utf8"));
  // d3 küre üzerinde çalışır: ters sarılmış halka "dünyanın geri kalanı" anlamına gelir, çevrilir.
  for (const f of source.features) {
    if (geoArea(f) > 2 * Math.PI) for (const p of polygons(f.geometry)) for (const ring of p) ring.reverse();
  }
  const projection = geoMercator().fitWidth(WIDTH - 8, source);
  const [[, top]] = geoPath(projection).bounds(source);
  const [tx, ty] = projection.translate();
  projection.translate([tx + 4, ty - top + 4]);
  const height = Math.ceil(geoPath(projection).bounds(source)[1][1] + 4);

  // Önce düzleme yansıtılır, sonra komşu sınırlar ortak kalacak şekilde sadeleştirilir.
  const flat = {
    type: "FeatureCollection",
    features: source.features.map((f: any) => ({
      type: "Feature",
      properties: { id: f.properties.shapeISO, name: f.properties.shapeName },
      geometry: {
        type: "MultiPolygon",
        coordinates: polygons(f.geometry).map((p) => p.map((ring) => ring.map((c) => projection(c as [number, number])))),
      },
    })),
  };
  const topo = simplify(presimplify(topology({ il: flat as any }, 1e5) as any), 0.3);
  const regions: Region[] = (feature(topo as any, (topo as any).objects.il) as any).features.map((f: any) => {
    const d = polygons(f.geometry)
      .flatMap((p) => p.map((ring) => `M${ring.slice(0, -1).map(([x, y]) => `${round(x)},${round(y)}`).join("L")}Z`))
      .join("");
    return { id: f.properties.id, name: f.properties.name, d, b: mainBox(d) };
  });
  regions.sort((a, b) => a.name.localeCompare(b.name, "tr"));
  return { w: WIDTH, h: height, proj: projectionInfo(projection), regions };
}

// world-atlas'ta ISO numarası olmayanlar. Listede olmayanlar (küçük ihtilaflı alanlar) atlanır.
const SPECIAL: Record<string, string> = { Kosovo: "XK", "N. Cyprus": "XNC", Somaliland: "SO" };
const FIXED_NAMES: Record<string, string> = { XNC: "Kuzey Kıbrıs" };
const ALIASES: Record<string, string[]> = {
  TR: ["Turkey", "Turkiye Cumhuriyeti", "Türkiye Cumhuriyeti", "Republic of Turkey"],
  US: ["ABD", "USA", "Amerika", "United States"],
  GB: ["İngiltere", "UK", "England", "Büyük Britanya"],
  CZ: ["Çek Cumhuriyeti", "Czech Republic"],
  NL: ["The Netherlands", "Holland"],
  XNC: ["KKTC", "Kuzey Kıbrıs Türk Cumhuriyeti", "Northern Cyprus"],
  BA: ["Bosna", "Bosna ve Hersek"],
  AE: ["BAE", "UAE"],
  MK: ["Makedonya"],
  RU: ["Rusya Federasyonu"],
};

function buildWorld() {
  const atlas = require("world-atlas/countries-50m.json");
  const detailed = (feature(atlas, atlas.objects.countries) as any).features;
  const weighted = presimplify(atlas, sphericalTriangleArea);
  const light = simplify(weighted, quantile(weighted, 0.4));
  const lighter = (feature(light as any, (light as any).objects.countries) as any).features;

  const keep = detailed.filter((f: any) => f.id !== "010"); // Antarktika çizilmez
  const projection = geoEqualEarth().fitWidth(WIDTH - 4, { type: "FeatureCollection", features: keep });
  const [[, top]] = geoPath(projection).bounds({ type: "FeatureCollection", features: keep });
  const [tx, ty] = projection.translate();
  projection.translate([tx + 2, ty - top + 2]);
  const height = Math.ceil(geoPath(projection).bounds({ type: "FeatureCollection", features: keep })[1][1] + 2);
  const path = geoPath(projection).digits(1);

  const en = new Intl.DisplayNames(["en"], { type: "region" });
  const tr = new Intl.DisplayNames(["tr"], { type: "region" });
  const byId = new Map<string, { id: string; name: string; d: string; aliases: Set<string> }>();

  detailed.forEach((f: any, i: number) => {
    if (f.id === "010") return;
    const id = f.id ? Intl.getCanonicalLocales(`und-${f.id}`)[0].slice(4) : SPECIAL[f.properties.name];
    if (!id) return;
    // Sadeleştirme çok küçük ülkeyi yok ederse ayrıntılı hali kullanılır.
    const simple = lighter[i].geometry ? path(lighter[i]) : null;
    const d = simple && simple.length > 20 ? simple : path(f);
    if (!d) return;
    const name = FIXED_NAMES[id] ?? tr.of(id)!;
    const region = byId.get(id) ?? { id, name, d: "", aliases: new Set(ALIASES[id]) };
    region.d += d;
    region.aliases.add(f.properties.name);
    if (!FIXED_NAMES[id]) region.aliases.add(en.of(id)!);
    byId.set(id, region);
  });

  const all = [...byId.values()].sort((a, b) => a.name.localeCompare(b.name, "tr"));
  return {
    map: { w: WIDTH, h: height, proj: projectionInfo(projection), regions: all.map(({ id, name, d }) => ({ id, name, d, b: mainBox(d) })) },
    countries: all.map(({ id, name, aliases }) => ({ id, name, aliases: [...aliases].filter((a) => a !== name) })),
  };
}

mkdirSync(OUT, { recursive: true });
const turkey = buildTurkey();
const world = buildWorld();
const places = { countries: world.countries, provinces: turkey.regions.map(({ id, name }) => ({ id, name })) };
for (const [file, data] of Object.entries({ turkey, world: world.map, places })) {
  const json = JSON.stringify(data);
  writeFileSync(`${OUT}/${file}.json`, `${json}\n`);
  console.log(`${file}.json  ${(json.length / 1024).toFixed(0)} KB  ${"regions" in data ? data.regions.length + " bölge" : ""}`);
}
