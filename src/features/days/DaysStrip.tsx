"use client";

// Karşılamanın altındaki şerit: birlikte geçen gün ve en yakın özel gün. Dokununca panel açılır.
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { sortUpcoming, together, type SpecialDay } from "./dates";
import { DaysSheet } from "./DaysSheet";
import { dayInTurkey } from "@/features/photos/details";
import { phrase } from "./phrases";
import { PixelNumber } from "./PixelNumber";
import "./days.css";

const DAY_MS = 86_400_000;
const TURKEY_OFFSET_MS = 3 * 3_600_000; // Türkiye yıl boyu UTC+3

/** Sayfa açık kalırsa Türkiye'de gün dönünce, ya da sekmeye geri dönülünce veri yenilenir. */
function useNewDay(today: string) {
  const router = useRouter();
  useEffect(() => {
    const check = () => {
      if (dayInTurkey(new Date()) !== today) router.refresh();
    };
    const untilMidnight = DAY_MS - ((Date.now() + TURKEY_OFFSET_MS) % DAY_MS);
    const timer = window.setTimeout(check, untilMidnight + 1000);
    document.addEventListener("visibilitychange", check);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [today, router]);
}

export function DaysStrip({ items, today }: { items: SpecialDay[]; today: string }) {
  const [open, setOpen] = useState(false);
  useNewDay(today);

  const span = together(items, today);
  const list = sortUpcoming(items, today).filter((item) => item.daysLeft >= 0);
  const nearest = list.filter((item) => item.daysLeft === list[0].daysLeft);
  const celebrating = nearest[0]?.daysLeft === 0;

  return (
    <>
      <button type="button" className="days-strip" data-today={celebrating || undefined} onClick={() => setOpen(true)} aria-haspopup="dialog">
        {span ? (
          <span className="days-count">
            <svg viewBox="0 0 7 6" shapeRendering="crispEdges" className="h-[18px] w-[21px] text-gul" fill="currentColor" aria-hidden="true">
              <path d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z" />
            </svg>
            <PixelNumber value={span.days} className="text-kandil" />
            <span>gündür birlikteyiz</span>
          </span>
        ) : null}
        <span className="days-next">
          {nearest.length ? (
            nearest.map((item) => (
              <span key={item.id} className="block break-words">
                {phrase(item)}
              </span>
            ))
          ) : (
            <span>Özel gün ekle</span>
          )}
        </span>
        <svg viewBox="0 0 4 7" shapeRendering="crispEdges" className="days-chevron" fill="currentColor" aria-hidden="true">
          <path d="M0 0h1v1h1v1h1v1h1v1H3v1H2v1H1v1H0V6h1V5h1V4h1V3H2V2H1V1H0z" />
        </svg>
        {celebrating ? (
          <span aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="days-spark" />
            ))}
          </span>
        ) : null}
      </button>
      {open ? <DaysSheet items={items} today={today} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
