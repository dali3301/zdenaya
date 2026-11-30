// Tarih, ülke, şehir ve not için sunucu tarafı kontrolü. Tarayıcıdan gelen veriye güvenilmez.

export const LIMITS = { place: 80, note: 2000 };

export type Details = { day: string; country: string | null; city: string | null; note: string | null };

// "2025-11-30" biçiminde, Türkiye saatine göre gün.
export const dayInTurkey = (date: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(date);

function text(value: unknown, max: number) {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string" || value.length > max) throw new Error("Alanlardan biri çok uzun.");
  return value.trim() || null;
}

export function parseDetails(input: Record<string, unknown>): Details {
  const day = typeof input.day === "string" ? input.day : "";
  if (day) {
    const date = new Date(`${day}T12:00:00+03:00`);
    // Geri çevirince aynı metin çıkmalı: "2025-02-31" gibi olmayan günler reddedilir.
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(date.getTime()) || dayInTurkey(date) !== day) {
      throw new Error("Tarih geçerli değil.");
    }
  }
  return {
    day,
    country: text(input.country, LIMITS.place),
    city: text(input.city, LIMITS.place),
    note: text(input.note, LIMITS.note),
  };
}

// Gün değişmediyse eldeki saat korunur; değiştiyse öğlen 12:00 yazılır.
export function resolveTakenAt(day: string, current: Date | null) {
  if (!day) return null;
  if (current && !Number.isNaN(current.getTime()) && dayInTurkey(current) === day) return current;
  return new Date(`${day}T12:00:00+03:00`);
}
