// Ekleme ve düzenleme formlarının ortak alanları.
import { LIMITS } from "./details";

export const field = "w-full rounded-lg border border-sis/20 bg-gece px-3 py-2 text-base";
export const primaryButton =
  "cursor-pointer rounded-lg border border-kandil/50 bg-kandil/10 px-4 py-2 font-semibold text-kandil hover:bg-kandil/20 disabled:cursor-wait disabled:opacity-60";
export const quietButton =
  "cursor-pointer rounded-lg border border-sis/15 px-4 py-2 hover:bg-gece-acik disabled:opacity-60";

type Values = { day?: string; country?: string | null; city?: string | null; note?: string | null };

export function PhotoDetailsFields({ values = {} }: { values?: Values }) {
  return (
    <>
      <label className="flex flex-col gap-1 text-sm text-sis/75">
        Tarih
        <input type="date" name="day" defaultValue={values.day} className={field} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-sm text-sis/75">
          Ülke
          <input name="country" defaultValue={values.country ?? ""} maxLength={LIMITS.place} className={field} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-sis/75">
          Şehir
          <input name="city" defaultValue={values.city ?? ""} maxLength={LIMITS.place} className={field} />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm text-sis/75">
        Not
        <textarea name="note" rows={3} defaultValue={values.note ?? ""} maxLength={LIMITS.note} className={field} />
      </label>
    </>
  );
}
