"use client";

// "Fotoğraf ekle" düğmesi ve penceresi.
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { useModal } from "@/components/use-modal";
import { PhotoDetailsFields, field, primaryButton, quietButton } from "./PhotoDetailsFields";
import { hashFile, readMeta, shrink } from "./prepare-image";
import { send } from "./request";

export function UploadPhoto() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={primaryButton} onClick={() => setOpen(true)}>
        Fotoğraf ekle
      </button>
      {open ? <UploadDialog onClose={() => setOpen(false)} /> : null}
    </>
  );
}

type Selected = { file: File; meta: Awaited<ReturnType<typeof readMeta>> };

function UploadDialog({ onClose }: { onClose: () => void }) {
  const dialog = useModal();
  const router = useRouter();
  const [selected, setSelected] = useState<Selected | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const close = () => dialog.current?.close();

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setError("");
    setSelected(null);
    if (!file) return;
    try {
      setSelected({ file, meta: await readMeta(file) });
    } catch {
      setError("Dosya okunamadı. Tekrar seç.");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");

    try {
      const [small, hash] = await Promise.all([shrink(selected.file), hashFile(selected.file)]);
      form.set("file", small, "foto.jpg");
      form.set("hash", hash);
    } catch {
      setError("Bu dosya açılamadı. JPG, PNG ya da WebP seç.");
      setBusy(false);
      return;
    }
    const { takenAt, latitude, longitude } = selected.meta;
    form.set("takenAt", takenAt);
    form.set("latitude", latitude);
    form.set("longitude", longitude);

    const message = await send("/api/photos", { method: "POST", body: form });
    if (message) {
      setError(message);
      setBusy(false);
      return;
    }
    router.refresh();
    close();
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      // Yükleme sürerken Esc pencereyi kapatmasın.
      onCancel={(event) => busy && event.preventDefault()}
      aria-labelledby="upload-title"
      className="m-auto max-h-[90dvh] w-[min(28rem,calc(100%-2rem))] rounded-2xl border border-sis/10 bg-gece-acik p-6 text-sis backdrop:bg-black/60"
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        <h2 id="upload-title" className="font-display text-2xl">
          Fotoğraf ekle
        </h2>
        <label className="flex flex-col gap-1 text-sm text-sis/75">
          Fotoğraf
          <input type="file" accept="image/jpeg,image/png,image/webp" required onChange={choose} className={field} />
        </label>
        {selected ? (
          <>
            <p className="text-sm text-sis/75">
              {selected.meta.latitude ? "Konum koordinatı bulundu." : "Fotoğrafta konum koordinatı yok."}
            </p>
            {/* key: yeni dosya seçilince alanlar yeni tarihle gelir. */}
            <PhotoDetailsFields key={selected.file.name} values={{ day: selected.meta.day }} />
          </>
        ) : null}
        <p role="alert" className="text-kandil empty:hidden">
          {error}
        </p>
        <div className="flex gap-3">
          <button type="submit" className={primaryButton} disabled={!selected || busy}>
            {busy ? "Ekleniyor" : "Ekle"}
          </button>
          <button type="button" className={quietButton} onClick={close} disabled={busy}>
            Vazgeç
          </button>
        </div>
      </form>
    </dialog>
  );
}
