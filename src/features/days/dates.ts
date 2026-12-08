// Takvim hesabı. Günler "yyyy-aa-gg" metni olarak alınır (Türkiye saatindeki gün);
// saat ve saat dilimi hesaba hiç karışmaz.

export type SpecialDay = {
  id: string;
  title: string;
  month: number;
  day: number;
  startYear: number | null;
  kind: "anniversary" | "birthday" | "special";
  person: string | null;
  isYearly: boolean;
  isRelationshipStart: boolean;
};

export type Upcoming = SpecialDay & {
  date: string;
  /** Negatifse tek seferlik gün geçmiştir. */
  daysLeft: number;
  /** Kaçıncı yıl ya da yaş; başlangıç yılı yoksa null. */
  nth: number | null;
};

const DAY_MS = 86_400_000;
const parts = (iso: string) => iso.split("-").map(Number) as [number, number, number];
const stamp = (iso: string) => {
  const [year, month, day] = parts(iso);
  return Date.UTC(year, month - 1, day);
};

export const daysBetween = (from: string, to: string) => Math.round((stamp(to) - stamp(from)) / DAY_MS);

const daysInMonth = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();

/** O yılda olmayan gün (artık olmayan yılda 29 Şubat) ayın son gününe çekilir. */
export function dateIn(year: number, month: number, day: number) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${year}-${pad(month)}-${pad(Math.min(day, daysInMonth(year, month)))}`;
}

export function upcoming(item: SpecialDay, today: string): Upcoming {
  let year = item.startYear ?? parts(today)[0];
  if (item.isYearly) {
    year = Math.max(parts(today)[0], year);
    if (dateIn(year, item.month, item.day) < today) year += 1;
  }
  const date = dateIn(year, item.month, item.day);
  return { ...item, date, daysLeft: daysBetween(today, date), nth: item.startYear === null ? null : year - item.startYear };
}

/** En yakından en uzağa; geçmiş tek seferlik günler sonda, yeniden eskiye. */
export function sortUpcoming(items: SpecialDay[], today: string) {
  const rank = (item: Upcoming) => (item.daysLeft >= 0 ? item.daysLeft : 1e9 - item.daysLeft);
  return items.map((item) => upcoming(item, today)).sort((a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title, "tr"));
}

/** Birlikte geçen süre. Başlangıç gelecekteyse null. */
export function together(items: SpecialDay[], today: string) {
  const start = items.find((item) => item.isRelationshipStart && item.startYear !== null);
  if (!start) return null;
  const from = dateIn(start.startYear!, start.month, start.day);
  const days = daysBetween(from, today);
  if (days < 0) return null;

  // Tam ay sayısı: ay dönümü kısa aylarda ayın son günüdür.
  const [fromYear, fromMonth, fromDay] = parts(from);
  const [year, month] = parts(today);
  const monthly = (count: number) => {
    const index = fromMonth - 1 + count;
    return dateIn(fromYear + Math.floor(index / 12), (index % 12) + 1, fromDay);
  };
  let months = (year - fromYear) * 12 + (month - fromMonth);
  if (monthly(months) > today) months -= 1;
  return { days, years: Math.floor(months / 12), months: months % 12, rest: daysBetween(monthly(months), today) };
}
