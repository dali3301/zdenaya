"use client";

// Harita sayfasının tamamı: Türkiye/Dünya anahtarı, sayaç, harita, yer paneli ve konumsuz fotoğraflar.
import { useMemo, useState } from "react";
import { Lightbox } from "@/features/photos/Lightbox";
import type { MapPhoto } from "@/features/photos/queries";
import { UploadDialog } from "@/features/photos/UploadPhoto";
import turkey from "./data/turkey.json";
import { MapCanvas, type MapData } from "./MapCanvas";
import { PhotoGrid, PlaceSheet } from "./PlaceSheet";
import { TURKEY, countryName, provinceName } from "./places";

type Mode = "turkey" | "world";
const MODES: { id: Mode; label: string }[] = [
  { id: "turkey", label: "Türkiye" },
  { id: "world", label: "Dünya" },
];

// Dünya haritası büyük olduğu için yalnızca istenince indirilir.
const loadWorld = () => import("./data/world.json").then((module) => module.default as MapData);

export function MapExplorer({ photos }: { photos: MapPhoto[] }) {
  const [mode, setMode] = useState<Mode>("turkey");
  const [world, setWorld] = useState<MapData | null>(null);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [focus, setFocus] = useState<{ id: string; n: number } | null>(null);
  const [adding, setAdding] = useState(false);
  const [open, setOpen] = useState<{ from: "place" | "unplaced"; id: string } | null>(null);

  const isTurkey = mode === "turkey";
  const map: MapData | null = isTurkey ? turkey : world;

  // Fotoğraflar yeniden eskiye sıralı geldiği için her grubun içi de öyle kalır.
  const { groups, counts, unplaced } = useMemo(() => {
    const groups = new Map<string, MapPhoto[]>();
    const unplaced: MapPhoto[] = [];
    for (const photo of photos) {
      const { country, province } = photo.spot;
      const key = isTurkey ? province : country;
      if (key) {
        const group = groups.get(key);
        if (group) group.push(photo);
        else groups.set(key, [photo]);
      } else if (!isTurkey || !country || country === TURKEY) {
        // Türkiye görünümünde yurt dışı fotoğrafı "konumsuz" sayılmaz.
        unplaced.push(photo);
      }
    }
    return { groups, unplaced, counts: new Map([...groups].map(([id, list]) => [id, list.length])) };
  }, [photos, isTurkey]);

  const nameOf = (id: string) => map?.regions.find((region) => region.id === id)?.name ?? (isTurkey ? provinceName(id) : countryName(id));
  const place = selected
    ? isTurkey
      ? { country: countryName(TURKEY), city: provinceName(selected) }
      : { country: countryName(selected), city: null }
    : null;
  const here = (selected && groups.get(selected)) || [];

  const viewing = open?.from === "place" ? here : unplaced;
  const openIndex = open ? viewing.findIndex((photo) => photo.id === open.id) : -1;

  function needWorld() {
    if (world) return;
    setFailed(false);
    loadWorld().then(setWorld, () => setFailed(true));
  }

  function switchMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    setSelected(null);
    setFocus(null);
    setOpen(null);
    if (next === "world") needWorld();
  }

  function pickFromList(id: string) {
    setSelected(id);
    setFocus((current) => ({ id, n: (current?.n ?? 0) + 1 }));
  }

  const visited = [...groups].sort((a, b) => b[1].length - a[1].length || nameOf(a[0]).localeCompare(nameOf(b[0]), "tr"));

  return (
    <main className="map-page" data-panel={selected ? "" : undefined}>
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-3xl">Haritamız</h1>
          <div role="group" aria-label="Harita görünümü" className="map-switch" data-mode={mode}>
            {MODES.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={mode === id}
                onClick={() => switchMode(id)}
                // Parmak ya da fare yaklaşınca dünya verisi inmeye başlar.
                onPointerEnter={id === "world" ? () => void loadWorld().catch(() => {}) : undefined}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-4 text-sis/75" aria-live="polite">
          <strong className="font-display text-2xl font-normal text-kandil tabular-nums">{isTurkey ? `${groups.size} / ${turkey.regions.length}` : groups.size}</strong>{" "}
          {isTurkey ? "İl" : "Ülke"}
        </p>

        {/* key: görünüm değişince harita yumuşakça yenisiyle yer değiştirir, yakınlaştırma sıfırlanır. */}
        <div key={mode} className="map-frame mt-3">
          {map ? (
            <MapCanvas
              map={map}
              counts={counts}
              selected={selected}
              focus={focus}
              maxZoom={isTurkey ? 8 : 30}
              label={isTurkey ? "Türkiye il haritası. Klavyeyle il seçmek için alttaki listeyi kullan." : "Dünya ülke haritası. Klavyeyle ülke seçmek için alttaki listeyi kullan."}
              onPick={setSelected}
            />
          ) : (
            <div className="map-svg flex flex-col items-center justify-center gap-3 text-sis/70" role="status">
              {failed ? (
                <>
                  <p>Dünya haritası yüklenemedi.</p>
                  <button type="button" className="min-h-11 cursor-pointer rounded-lg border border-sis/20 px-4" onClick={needWorld}>
                    Tekrar dene
                  </button>
                </>
              ) : (
                <p>Harita yükleniyor…</p>
              )}
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-sis/60">
          <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Renklerin anlamı">
            {["Henüz yok", "1 fotoğraf", "2-4", "5 ve üzeri"].map((text, tier) => (
              <li key={text} className="flex items-center gap-1.5">
                <span aria-hidden="true" className="map-swatch" data-tier={tier} />
                {text}
              </li>
            ))}
          </ul>
          <p>
            {isTurkey ? (
              <>
                İl sınırları:{" "}
                <a href="https://www.geoboundaries.org" target="_blank" rel="noreferrer" className="underline">
                  geoBoundaries
                </a>
                ,{" "}
                <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">
                  © OpenStreetMap katkıcıları
                </a>
                ,{" "}
                <a href="https://creativecommons.org/licenses/by-sa/2.0/" target="_blank" rel="noreferrer" className="underline">
                  CC BY-SA 2.0
                </a>
              </>
            ) : (
              "Ülke sınırları: Natural Earth"
            )}
          </p>
        </div>

        <label className="mt-6 flex max-w-sm flex-col gap-1 text-sm text-sis/75">
          {isTurkey ? "İl seç" : "Ülke seç"}
          <select
            className="min-h-11 w-full rounded-lg border border-sis/20 bg-gece px-3 text-base text-sis"
            value={selected ?? ""}
            onChange={(event) => (event.target.value ? pickFromList(event.target.value) : setSelected(null))}
          >
            <option value="">Listeden seç…</option>
            {map?.regions.map((region) => (
              <option key={region.id} value={region.id}>
                {region.name}
                {counts.has(region.id) ? ` (${counts.get(region.id)})` : ""}
              </option>
            ))}
          </select>
        </label>

        {visited.length ? (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Gidilen yerler">
            {visited.map(([id, list]) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => pickFromList(id)}
                  className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-sis/15 bg-gece-acik px-4 hover:border-kandil/60"
                >
                  {nameOf(id)}
                  <span className="text-sm text-kandil tabular-nums">{list.length}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        {unplaced.length ? (
          <section className="mt-12">
            <h2 className="font-display text-xl">
              {isTurkey ? "İli belli olmayanlar" : "Konumsuz"} ({unplaced.length})
            </h2>
            <p className="mt-1 mb-4 text-sm text-sis/65">Fotoğrafa dokunup “Düzenle” ile yerini seçebilirsin.</p>
            <div className="max-w-xl">
              <PhotoGrid photos={unplaced} onOpen={(id) => setOpen({ from: "unplaced", id })} />
            </div>
          </section>
        ) : null}
      </div>

      {selected && place ? (
        <PlaceSheet
          title={nameOf(selected)}
          photos={here}
          unplaced={unplaced}
          place={place}
          onOpen={(id) => setOpen({ from: "place", id })}
          onAdd={() => setAdding(true)}
          onClose={() => setSelected(null)}
        />
      ) : null}

      {adding && place ? <UploadDialog preset={place} onClose={() => setAdding(false)} /> : null}

      {open && openIndex !== -1 ? (
        <Lightbox photos={viewing} index={openIndex} onChange={(index) => setOpen({ from: open.from, id: viewing[index].id })} onClose={() => setOpen(null)} />
      ) : null}
    </main>
  );
}
