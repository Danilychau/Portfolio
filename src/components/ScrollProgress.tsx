"use client";

import { useSyncExternalStore } from "react";

import { scrollProgressLabel } from "@/data/portfolio";

/**
 * На узких экранах счётчика нет: брейкпоинт тот же, что у кнопки звука (max-[760px]:hidden).
 * Именно «<», не max-width: так Tailwind компилирует max-[760px], и ровно на 760px счётчик виден.
 */
const HIDDEN_QUERY = "(width < 760px)";

/** Процент пройденной страницы, 0–100. Страница не скроллится или счётчик скрыт — 0. */
function readProgress(): number {
  if (window.matchMedia(HIDDEN_QUERY).matches) return 0;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (max <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100)));
}

/**
 * Скролл, размер окна и высота контента; не чаще раза за кадр.
 * Пока счётчик скрыт, слушаем только сам брейкпоинт (ресайз, поворот экрана).
 */
function subscribe(onChange: () => void): () => void {
  let frame = 0;
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      onChange();
    });
  };

  // Следим за body: у <html> высота окна (h-full), вместе с контентом растёт только body.
  const observer = new ResizeObserver(schedule);
  const start = () => {
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    observer.disconnect();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  };

  const hidden = window.matchMedia(HIDDEN_QUERY);
  const sync = () => {
    if (hidden.matches) stop();
    else start();
    onChange();
  };
  if (!hidden.matches) start();
  hidden.addEventListener("change", sync);

  return () => {
    hidden.removeEventListener("change", sync);
    stop();
  };
}

/**
 * Счётчик прогресса скролла «18%» в правом верхнем углу окна, только на главной — пара к кнопке звука
 * в правом нижнем: те же отступы (corner-*) и та же высота 32px. Правый край текста
 * стоит на месте края кнопки, середина строки — на месте центра иконки.
 * Клики пропускает. На мобильных (до 760px) скрыт. В интро главной проявляется вместе с кнопкой.
 */
export function ScrollProgress() {
  const progress = useSyncExternalStore(subscribe, readProgress, () => 0);

  return (
    <div
      role="progressbar"
      aria-label={scrollProgressLabel}
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
      data-intro-part="bar"
      className="pointer-events-none fixed top-corner-top right-corner-right z-50 flex h-8 items-center text-scroll-progress text-foreground tabular-nums select-none max-[760px]:hidden"
    >
      {`${progress}%`}
    </div>
  );
}
