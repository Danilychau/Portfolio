"use client";

import { useSyncExternalStore } from "react";

import type { Profile } from "@/data/types";

type Location = Profile["location"];

/** Москва + Europe/Moscow → «Москва, 20:12 (UTC+3)». Смещение тоже берётся из Intl. */
function formatLocalTime({ city, timeZone }: Location): string {
  const parts = new Intl.DateTimeFormat("ru-RU", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZoneName: "shortOffset",
  }).formatToParts(new Date());
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  const offset = get("timeZoneName").replace("GMT", "UTC");
  return `${city}, ${get("hour")}:${get("minute")} (${offset})`;
}

/** Будит подписчика в начале каждой минуты, дальше — раз в минуту. */
function subscribeToMinutes(onChange: () => void): () => void {
  let interval: ReturnType<typeof setInterval> | undefined;
  const timeout = setTimeout(() => {
    onChange();
    interval = setInterval(onChange, 60_000);
  }, 60_000 - (Date.now() % 60_000));
  return () => {
    clearTimeout(timeout);
    clearInterval(interval);
  };
}

/**
 * Футер (Figma 7475:4369): «Москва, ЧЧ:ММ (UTC+3)», 12px Medium, строка 20px.
 * Время живое (Intl, часовой пояс из данных), обновляется раз в минуту.
 * На сервере, до гидратации и без JS — статичная строка из макета.
 */
export function Footer({ location }: { location: Location }) {
  const text = useSyncExternalStore(
    subscribeToMinutes,
    () => formatLocalTime(location),
    () => location.fallback,
  );

  return (
    <footer>
      <p className="text-footer text-foreground">{text}</p>
    </footer>
  );
}
