// Formdan gelen veri sunucuda denetlenir.
export const TITLE_MAX = 80;
export const PERSON_MAX = 40;

export function parseDay(input: Record<string, unknown>) {
  const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max + 1) : "");
  const title = text(input.title, TITLE_MAX);
  if (!title || title.length > TITLE_MAX) throw new Error(`Başlık 1 ile ${TITLE_MAX} karakter arasında olmalı.`);

  const kind = input.kind;
  if (kind !== "anniversary" && kind !== "birthday" && kind !== "special") throw new Error("Tür geçerli değil.");

  const match = typeof input.date === "string" ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.date) : null;
  const [year, month, day] = match ? match.slice(1).map(Number) : [0, 0, 0];
  const real = new Date(Date.UTC(year, month - 1, day));
  if (year < 1900 || year > 2100 || real.getUTCMonth() !== month - 1 || real.getUTCDate() !== day) {
    throw new Error("Tarih geçerli değil.");
  }

  const person = kind === "birthday" ? text(input.person, PERSON_MAX) : "";
  if (kind === "birthday" && (!person || person.length > PERSON_MAX)) throw new Error("Kimin doğum günü olduğunu yaz.");

  // Doğum günü her yıl tekrarlanır. Her yıl kutlanan sıradan günlerde yıl saklanmaz.
  const isYearly = kind === "birthday" || input.isYearly === true;
  return { title, kind, month, day, isYearly, person: person || null, startYear: kind === "special" && isYearly ? null : year } as const;
}
