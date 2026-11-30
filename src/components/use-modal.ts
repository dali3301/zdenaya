// <dialog> öğesini ekrana gelir gelmez tam pencere (modal) olarak açar.
import { useEffect, useRef } from "react";

export function useModal() {
  const ref = useRef<HTMLDialogElement>(null);

  // Temizlik fonksiyonunda close() ÇAĞRILMAZ: geliştirme modunda React efekti iki kez çalıştırır,
  // gecikmeli gelen "close" olayı pencereyi hemen kapatır. Kapatmak için ref.current.close() kullan.
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);

  return ref;
}
