// Tarayıcıya giden fotoğraf bilgisi. Blob yolları ve koordinatlar bilerek yok.
export type PhotoView = {
  id: string;
  width: number;
  height: number;
  month: string; // "Kasım 2025"
  date: string | null; // "30 Kasım 2025"
  day: string; // "2025-11-30", düzenleme formu için
  country: string | null;
  city: string | null;
  note: string | null;
  noteBy: string | null;
};

export const photoSrc = (id: string, size: "kucuk" | "buyuk") => `/api/photos/${id}?boyut=${size}`;
