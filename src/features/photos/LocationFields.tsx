"use client";

// Elle konum seçimi. GPS'i olmayan ya da yanlış eşleşen fotoğraf haritada doğru yere düşsün.
import { useState } from "react";
import { COUNTRIES, PROVINCES, TURKEY, countryName, matchCountry, matchProvince, provinceName } from "@/features/map/places";
import { LIMITS } from "./details";

type Props = { country?: string | null; city?: string | null; className: string };

const TURKEY_NAME = countryName(TURKEY);

export function LocationFields({ country, city, className }: Props) {
  // "TÜRKİYE" ya da "Turkey" gibi eski yazımlar listedeki adla açılır; tanınmayan değer korunur.
  const known = matchCountry(country) ?? (!country && matchProvince(city) ? TURKEY : null);
  const initial = known ? countryName(known) : (country ?? "");
  const [selected, setSelected] = useState(initial);
  const keptCity = selected === initial ? (city ?? "") : "";
  const province = matchProvince(keptCity);

  return (
    <div className="grid grid-cols-2 gap-3">
      <label className="flex min-w-0 flex-col gap-1 text-sm text-sis/75">
        Ülke
        <select name="country" value={selected} onChange={(event) => setSelected(event.target.value)} className={className}>
          <option value="">Belirtilmedi</option>
          <option value={TURKEY_NAME}>{TURKEY_NAME}</option>
          {initial && !known && <option value={initial}>{initial}</option>}
          <optgroup label="Diğer ülkeler">
            {COUNTRIES.filter((item) => item.id !== TURKEY).map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      <label className="flex min-w-0 flex-col gap-1 text-sm text-sis/75">
        {selected === TURKEY_NAME ? "İl" : "Şehir (isteğe bağlı)"}
        {selected === TURKEY_NAME ? (
          <select key="il" name="city" defaultValue={province ? provinceName(province) : keptCity} className={className}>
            <option value="">Belirtilmedi</option>
            {keptCity && !province && <option value={keptCity}>{keptCity}</option>}
            {PROVINCES.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        ) : (
          <input key={`sehir-${selected}`} name="city" defaultValue={keptCity} maxLength={LIMITS.place} className={className} />
        )}
      </label>
    </div>
  );
}
