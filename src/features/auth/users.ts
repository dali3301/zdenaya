// İki kullanıcıyı .env dosyasından okur. "server-only": tarayıcı koduna karışırsa derleme durur.
import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import type { UserId } from "./session";

export type User = { id: UserId; name: string };

function accounts() {
  const { USER1_NAME, USER1_PASSWORD, USER2_NAME, USER2_PASSWORD } = process.env;
  if (!USER1_NAME || !USER1_PASSWORD || !USER2_NAME || !USER2_PASSWORD) {
    throw new Error("USER1/USER2 ad ve şifre alanları .env dosyasında dolu olmalı.");
  }
  // Kimin girdiği şifreden anlaşılıyor, bu yüzden şifreler aynı olamaz.
  if (USER1_PASSWORD === USER2_PASSWORD) {
    throw new Error("USER1_PASSWORD ve USER2_PASSWORD birbirinden farklı olmalı.");
  }
  return [
    { id: "1" as const, name: USER1_NAME, password: USER1_PASSWORD },
    { id: "2" as const, name: USER2_NAME, password: USER2_PASSWORD },
  ];
}

const digest = (value: string) => createHash("sha256").update(value).digest();

export function findUserByPassword(password: string): User | null {
  const given = digest(password);
  let match: User | null = null;
  // Erken çıkmadan ikisini de karşılaştır: yanıt süresi ipucu vermesin.
  for (const account of accounts()) {
    if (timingSafeEqual(given, digest(account.password))) {
      match = { id: account.id, name: account.name };
    }
  }
  return match;
}

export function getUserById(id: UserId): User | null {
  const account = accounts().find((a) => a.id === id);
  return account ? { id: account.id, name: account.name } : null;
}
