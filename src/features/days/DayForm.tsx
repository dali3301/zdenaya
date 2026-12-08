"use client";

// Özel gün ekleme ve düzenleme formu.
import { useState, type FormEvent } from "react";
import { field, primaryButton, quietButton } from "@/features/photos/PhotoDetailsFields";
import { send } from "@/features/photos/request";
import { dateIn, type SpecialDay } from "./dates";
import { PERSON_MAX, TITLE_MAX } from "./parse";

const label = "flex min-w-0 flex-col gap-1 text-sm text-sis/75";
const input = `${field} min-h-11 text-sis`;

type Props = { item: SpecialDay | null; thisYear: number; onDone: () => void; onCancel: () => void };

export function DayForm({ item, thisYear, onDone, onCancel }: Props) {
  const [kind, setKind] = useState<SpecialDay["kind"]>(item?.kind ?? "special");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const locked = item?.isRelationshipStart ?? false;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    const message = await send(item ? `/api/days/${item.id}` : "/api/days", {
      method: item ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...Object.fromEntries(form), kind, isYearly: locked || form.has("isYearly") }),
    });
    setBusy(false);
    if (message) return setError(message);
    onDone();
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3" autoComplete="off">
      <label className={label}>
        Başlık
        <input name="title" required maxLength={TITLE_MAX} defaultValue={item?.title} className={input} />
      </label>
      <label className={label}>
        Tarih
        <input type="date" name="date" required min="1900-01-01" max="2100-12-31" defaultValue={item ? dateIn(item.startYear ?? thisYear, item.month, item.day) : ""} className={input} />
      </label>
      {locked ? (
        <p className="text-sm text-sis/60">Birlikte geçen gün sayacı bu tarihten başlar.</p>
      ) : (
        <>
          <label className={label}>
            Tür
            <select value={kind} onChange={(event) => setKind(event.target.value as SpecialDay["kind"])} className={input}>
              <option value="special">Özel gün</option>
              <option value="anniversary">Yıldönümü</option>
              <option value="birthday">Doğum günü</option>
            </select>
          </label>
          {kind === "birthday" ? (
            <label className={label}>
              Kimin doğum günü?
              <input name="person" required maxLength={PERSON_MAX} defaultValue={item?.person ?? ""} className={input} />
            </label>
          ) : (
            <label className="flex min-h-11 cursor-pointer items-center gap-3">
              <input type="checkbox" name="isYearly" defaultChecked={item?.isYearly ?? true} className="size-5 accent-kandil" />
              Her yıl tekrarlansın
            </label>
          )}
        </>
      )}
      <p role="alert" className="text-kandil empty:hidden">
        {error}
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="submit" className={`${primaryButton} min-h-11`} disabled={busy}>
          {busy ? "Kaydediliyor…" : "Kaydet"}
        </button>
        <button type="button" className={`${quietButton} min-h-11`} onClick={onCancel} disabled={busy}>
          Vazgeç
        </button>
      </div>
    </form>
  );
}
