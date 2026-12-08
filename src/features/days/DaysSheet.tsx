"use client";

// Tüm özel günler: sayaç özeti, yakından uzağa liste, ekleme, düzenleme, silme.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Sheet } from "@/components/Sheet";
import { primaryButton, quietButton } from "@/features/photos/PhotoDetailsFields";
import { send } from "@/features/photos/request";
import { sortUpcoming, together, type SpecialDay, type Upcoming } from "./dates";
import { DayForm } from "./DayForm";
import { milestone } from "./phrases";
import { PixelNumber } from "./PixelNumber";

const dateFormat = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long", timeZone: "UTC" });
const formatDate = (iso: string) => dateFormat.format(new Date(`${iso}T00:00:00Z`));
const countdown = (days: number) => (days === 0 ? "Bugün" : days > 0 ? `${days} gün kaldı` : "Geçti");

type Props = { items: SpecialDay[]; today: string; onClose: () => void };

export function DaysSheet({ items, today, onClose }: Props) {
  const router = useRouter();
  // null: liste, "new": yeni kayıt, diğer: düzenlenen kaydın kimliği.
  const [editing, setEditing] = useState<string | null>(null);
  const [refreshing, startRefresh] = useTransition();
  const span = together(items, today);
  const list = sortUpcoming(items, today);
  const current = items.find((item) => item.id === editing) ?? null;

  const refresh = () =>
    startRefresh(() => {
      router.refresh();
      setEditing(null);
    });

  const summary = span && [span.years && `${span.years} yıl`, span.months && `${span.months} ay`, `${span.rest} gün`].filter(Boolean).join(", ");

  return (
    <Sheet title={editing ? (current ? "Günü düzenle" : "Yeni özel gün") : "Özel günlerimiz"} bodyKey={editing ?? "list"} onClose={onClose}>
      {editing ? (
        <DayForm item={current} thisYear={Number(today.slice(0, 4))} onDone={refresh} onCancel={() => setEditing(null)} />
      ) : (
        <div aria-busy={refreshing}>
          {span ? (
            <div className="days-total">
              <PixelNumber value={span.days} className="text-kandil" />
              <p>gündür birlikteyiz</p>
              <p className="w-full text-sm text-sis/65">{summary}</p>
            </div>
          ) : null}
          <ul className="divide-y divide-sis/10">
            {list.map((item) => (
              <Row key={item.id} item={item} onEdit={() => setEditing(item.id)} onRemoved={refresh} />
            ))}
          </ul>
          <button type="button" className={`${primaryButton} mt-4 min-h-11 w-full`} onClick={() => setEditing("new")}>
            Özel gün ekle
          </button>
        </div>
      )}
    </Sheet>
  );
}

function Row({ item, onEdit, onRemoved }: { item: Upcoming; onEdit: () => void; onRemoved: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const info = milestone(item);

  async function remove() {
    setBusy(true);
    setError("");
    const message = await send(`/api/days/${item.id}`, { method: "DELETE" });
    setBusy(false);
    if (message) return setError(message);
    onRemoved();
  }

  return (
    <li className="py-3" data-today={item.daysLeft === 0 || undefined}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold break-words">{item.title}</h3>
          <p className="text-sm text-sis/65">{formatDate(item.date)}</p>
          <p className="text-sm">
            <span className={item.daysLeft === 0 ? "font-semibold text-kandil" : item.daysLeft < 0 ? "text-sis/55" : "text-kandil"}>{countdown(item.daysLeft)}</span>
            {info ? <span className="text-sis/75">, {info}</span> : null}
          </p>
        </div>
        <div className="flex shrink-0">
          <button type="button" className="days-icon" onClick={onEdit} aria-label={`${item.title}: düzenle`}>
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 20l4-1 11-11-3-3L5 16z" />
            </svg>
          </button>
          {item.isRelationshipStart ? (
            <span aria-hidden="true" className="size-11" />
          ) : (
            <button type="button" className="days-icon" onClick={() => setConfirming(true)} aria-label={`${item.title}: sil`}>
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
              </svg>
            </button>
          )}
        </div>
      </div>
      {confirming ? (
        <div className="mt-2 flex flex-col gap-2 rounded-lg border border-gul/60 bg-gul/10 p-3">
          <p>“{item.title}” kalıcı olarak silinecek. Geri alınamaz.</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="min-h-11 cursor-pointer rounded-lg bg-gul px-4 font-semibold text-white disabled:opacity-60" onClick={remove} disabled={busy}>
              {busy ? "Siliniyor…" : "Evet, sil"}
            </button>
            <button type="button" className={`${quietButton} min-h-11`} onClick={() => setConfirming(false)} disabled={busy}>
              Vazgeç
            </button>
          </div>
        </div>
      ) : null}
      <p role="alert" className="text-kandil empty:hidden">
        {error}
      </p>
    </li>
  );
}
