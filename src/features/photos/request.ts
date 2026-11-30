// Tarayıcıdan API'ye istek atar; hata varsa kullanıcıya gösterilecek metni döndürür.
export async function send(url: string, init: RequestInit): Promise<string | null> {
  try {
    const response = await fetch(url, init);
    if (response.ok) return null;
    const data = await response.json().catch(() => null);
    return data?.error ?? "İşlem yapılamadı. Tekrar dene.";
  } catch {
    return "Bağlantı kurulamadı. İnternetini kontrol et.";
  }
}
