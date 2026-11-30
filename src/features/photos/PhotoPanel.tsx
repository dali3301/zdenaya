"use client";

// Lightbox'ın alt bölümü: bilgi gösterme, düzenleme formu ve silme onayı.
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { PhotoCaption } from "./PhotoCaption";
import { PhotoDetailsFields, primaryButton, quietButton } from "./PhotoDetailsFields";
import { send } from "./request";
import type { PhotoView } from "./types";

export type PanelMode = "view" | "edit" | "delete";

type Props = { photo: PhotoView; mode: PanelMode; onModeChange: (mode: PanelMode) => void };

export function PhotoPanel({ photo, mode, onModeChange }: Props) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  // Sayfa yenilenene kadar düğmeler kapalı kalsın.
  const [refreshing, startRefresh] = useTransition();
  const busy = saving || refreshing;

  const change = (next: PanelMode) => {
    setError("");
    onModeChange(next);
  };

  async function run(init: RequestInit) {
    setSaving(true);
    setError("");
    const message = await send(`/api/photos/${photo.id}`, init);
    setSaving(false);
    if (message) return setError(message);
    startRefresh(() => {
      router.refresh();
      onModeChange("view");
    });
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run({
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))),
    });
  }

  const alert = (
    <p role="alert" className="text-kandil empty:hidden">
      {error}
    </p>
  );

  if (mode === "edit") {
    return (
      <form onSubmit={save} className="flex flex-col gap-3">
        <PhotoDetailsFields values={photo} />
        {alert}
        <div className="flex gap-3">
          <button type="submit" className={primaryButton} disabled={busy}>
            {busy ? "Kaydediliyor" : "Kaydet"}
          </button>
          <button type="button" className={quietButton} onClick={() => change("view")} disabled={busy}>
            Vazgeç
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <PhotoCaption photo={photo} />
      {alert}
      {mode === "delete" ? (
        <div className="flex flex-col gap-3 rounded-lg border border-gul/60 bg-gul/10 p-3">
          <p>Bu fotoğraf ve notu kalıcı olarak silinecek. Geri alınamaz.</p>
          <div className="flex gap-3">
            <button
              type="button"
              className="cursor-pointer rounded-lg bg-gul px-4 py-2 font-semibold text-white disabled:opacity-60"
              onClick={() => run({ method: "DELETE" })}
              disabled={busy}
            >
              {busy ? "Siliniyor" : "Evet, sil"}
            </button>
            <button type="button" className={quietButton} onClick={() => change("view")} disabled={busy}>
              Vazgeç
            </button>
          </div>
        </div>
      ) : (
        <div className="flex gap-3">
          <button type="button" className={quietButton} onClick={() => change("edit")}>
            Düzenle
          </button>
          <button type="button" className={quietButton} onClick={() => change("delete")}>
            Sil
          </button>
        </div>
      )}
    </div>
  );
}
