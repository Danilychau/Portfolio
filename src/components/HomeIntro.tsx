"use client";

import { useLayoutEffect } from "react";

import { runHomeIntro } from "@/lib/home-intro";

/**
 * Запускает интро главной (src/lib/home-intro.ts). Ничего не рендерит.
 * useLayoutEffect — до первой отрисовки: при переходе на главную внутри сайта
 * (без класса pre-anim) части не успевают мелькнуть до старта анимаций.
 */
export function HomeIntro() {
  useLayoutEffect(() => runHomeIntro(), []);
  return null;
}
