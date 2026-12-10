"use client";

import { useRef, useSyncExternalStore } from "react";

import { ProgressiveBlur } from "@/components/ProgressiveBlur";
import type { Profile } from "@/data/types";
import { enterIn } from "@/lib/enter-in";

type Location = Profile["location"];

const MINUTE = 60_000;

/** Москва + Europe/Moscow → «Москва, 20:12 (UTC+3)». Смещение тоже берётся из Intl. */
function formatLocalTime({ city, timeZone }: Location, timestamp: number): string {
  const parts = new Intl.DateTimeFormat("ru-RU", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZoneName: "shortOffset",
  }).formatToParts(timestamp);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  const offset = get("timeZoneName").replace("GMT", "UTC");
  return `${city}, ${get("hour")}:${get("minute")} (${offset})`;
}

const currentMinute = () => Math.floor(Date.now() / MINUTE);

/**
 * Снимок для useSyncExternalStore — номер текущей минуты.
 * Меняется только в subscribe, а не при каждом вызове getSnapshot:
 * иначе на границе минуты два вызова подряд вернут разное значение
 * и React выдаст «The result of getSnapshot should be cached».
 */
let minuteSnapshot = currentMinute();

/** Будит подписчика в начале каждой минуты, дальше — раз в минуту. */
function subscribeToMinutes(onChange: () => void): () => void {
  const tick = () => {
    minuteSnapshot = currentMinute();
    onChange();
  };
  // Модуль мог загрузиться заранее — сверяемся с часами при подписке.
  minuteSnapshot = currentMinute();

  let interval: ReturnType<typeof setInterval> | undefined;
  const timeout = setTimeout(() => {
    tick();
    interval = setInterval(tick, MINUTE);
  }, MINUTE - (Date.now() % MINUTE));
  return () => {
    clearTimeout(timeout);
    clearInterval(interval);
  };
}

const getMinuteSnapshot = () => minuteSnapshot;
/** На сервере и при гидратации — null: показываем строку из макета. */
const getServerMinuteSnapshot = () => null;

/**
 * Футер (Figma 7475:4369): «Москва, ЧЧ:ММ (UTC+3)», 12px Medium, строка 20px.
 * Время живое (Intl, часовой пояс из данных), обновляется раз в минуту.
 * На сервере, до гидратации и без JS — статичная строка из макета.
 * Вместе с футером на страницу приходит блюр у нижнего края окна: над футером он скрывается.
 * enterIndex — место футера в появлении страницы ([data-in]); introSection — футер
 * проявляется в интро главной (src/lib/home-intro.ts). Блюр не анимируется:
 * opacity на его предке отрезала бы backdrop-filter от страницы.
 */
export function Footer({
  location,
  enterIndex,
  introSection = false,
}: {
  location: Location;
  enterIndex?: number;
  introSection?: boolean;
}) {
  const minute = useSyncExternalStore(subscribeToMinutes, getMinuteSnapshot, getServerMinuteSnapshot);
  const ref = useRef<HTMLElement>(null);
  const text = minute === null ? location.fallback : formatLocalTime(location, minute * MINUTE);

  return (
    <>
      <footer
        ref={ref}
        {...(enterIndex === undefined ? {} : enterIn(enterIndex))}
        data-intro-part={introSection ? "section" : undefined}
      >
        <p className="text-footer text-foreground">{text}</p>
      </footer>
      <ProgressiveBlur hideOver={ref} />
    </>
  );
}
