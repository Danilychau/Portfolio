"use client";

import { useLayoutEffect, useRef } from "react";

import { runCaseReveal } from "@/lib/case-reveal";
import { getHomeIntroVariant, markHomeIntroPlayed, runHomeIntro } from "@/lib/home-intro";

/**
 * Появление главной. Рендерит только скрытый якорь, чтобы найти <main>.
 *
 * Первый заход на загрузку страницы (новая вкладка, F5) — полное интро (src/lib/home-intro.ts).
 * Возврат на главную внутри сайта — как на странице кейса (src/lib/case-reveal.ts):
 * первый экран сразу виден, ряды [data-reveal] ниже экрана всплывают при скролле.
 *
 * Вариант выбирается в эффекте, а не в состоянии: при уходе на кейс Next прячет главную,
 * а не удаляет, и при возврате состояние осталось бы старым, а эффект запускается заново.
 * useLayoutEffect — до первой отрисовки: части не успевают мелькнуть до старта анимаций.
 */
export function HomeIntro() {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (getHomeIntroVariant() === "case") {
      const root = ref.current?.closest("main");
      return root ? runCaseReveal(root) : undefined;
    }
    const stopIntro = runHomeIntro();
    const cancelMark = markHomeIntroPlayed();
    return () => {
      cancelMark();
      stopIntro();
    };
  }, []);

  return <span ref={ref} hidden />;
}
