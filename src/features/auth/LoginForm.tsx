"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (response.ok) {
        // Sunucu yeni cookie ile galeriyi üretir.
        router.replace("/");
        return;
      }
      const data = await response.json().catch(() => null);
      setError(data?.error ?? "Giriş yapılamadı. Tekrar dene.");
    } catch {
      setError("Bağlantı kurulamadı. İnternetini kontrol et.");
    }
    setPending(false);
  }

  return (
    // method="post": JavaScript yüklenmeden gönderilirse şifre adres çubuğuna yazılmasın.
    <form method="post" onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
      <label htmlFor="password" className="text-sis/75">
        Şifren
      </label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        maxLength={200}
        aria-describedby="login-error"
        className="h-12 rounded-lg border border-sis/20 bg-gece px-4 text-base"
      />
      <button
        type="submit"
        disabled={pending}
        className="h-12 cursor-pointer rounded-lg border border-kandil/50 bg-kandil/10 font-semibold text-kandil transition-colors hover:bg-kandil/20 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Giriş yapılıyor" : "Giriş yap"}
      </button>
      <p id="login-error" role="alert" className="text-kandil empty:-mt-4">
        {error}
      </p>
    </form>
  );
}
