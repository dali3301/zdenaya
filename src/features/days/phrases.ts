// Şeritte ve listede görünen cümleler.
import type { Upcoming } from "./dates";

const VOWELS = "aeıioöuü";

/** Tamlayan eki: ünlü uyumuna göre "ın, in, un, ün"; ünlüyle biten sözcükte araya "n" girer. */
export function genitive(word: string, apostrophe: boolean) {
  const lower = word.toLocaleLowerCase("tr");
  const last = [...lower].reverse().find((letter) => VOWELS.includes(letter)) ?? "i";
  const vowel = "aı".includes(last) ? "ı" : "ei".includes(last) ? "i" : "ou".includes(last) ? "u" : "ü";
  const buffer = VOWELS.includes(lower.at(-1) ?? "") ? "n" : "";
  return `${word}${apostrophe ? "’" : ""}${buffer}${vowel}n`;
}

export function phrase({ title, kind, person, nth, daysLeft, isRelationshipStart }: Upcoming) {
  const today = daysLeft === 0;
  const left = `${daysLeft} gün kaldı`;

  if (kind === "birthday") {
    const name = person ?? title;
    if (!nth) return today ? `Doğum günün kutlu olsun, ${name}!` : `${title}: ${left}`;
    return today ? `${name} ${nth} yaşına girdi!` : `${genitive(name, true)} ${nth}. doğum gününe ${left}`;
  }
  if (kind === "anniversary" && nth) {
    if (isRelationshipStart) return today ? `${nth}. yıldönümümüz kutlu olsun!` : `${nth}. yıldönümümüze ${left}`;
    const named = `${genitive(title, false)} ${nth}. yılı`;
    return today ? `${named} kutlu olsun!` : `${named}: ${left}`;
  }
  return today ? `Bugün ${title}!` : `${title}: ${left}`;
}

/** Listedeki küçük bilgi: yaş ya da kaçıncı yıl. */
export function milestone({ kind, nth, daysLeft }: Upcoming) {
  if (!nth || nth < 0) return null;
  if (kind === "birthday") return daysLeft === 0 ? `${nth} yaşında` : daysLeft > 0 ? `${nth} yaşında olacak` : `${nth} yaş`;
  return kind === "anniversary" ? `${nth}. yıl` : null;
}
