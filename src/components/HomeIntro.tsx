"use client";

import { useLayoutEffect, useRef } from "react";

import { finishIntro, isHomeIntroPlayed, markHomeIntroPlayed, runHomeIntro } from "@/lib/home-intro";
import { isHomeDocumentLoad, restoreHomeScroll, trackHomeScroll } from "@/lib/home-scroll";
import { clearSplashFade, runSplash, shouldPlaySplash } from "@/lib/splash";

/**
 * Появление главной. Рендерит только скрытый якорь, чтобы найти <main>.
 *
 * Первый показ главной в этой вкладке — сплэш (src/lib/splash.ts), внутри него стартует интро
 * (src/lib/home-intro.ts). Неважно, открыли её сразу или пришли из кейса.
 * Дальше, при возврате и F5, страница сразу стоит целиком, без анимаций, и на прежнем месте.
 * Показана ли она уже, помнит один флаг в sessionStorage (isHomeIntroPlayed).
 *
 * Всё решается в эффекте, а не в состоянии: при уходе на кейс Next прячет главную,
 * а не удаляет, и при возврате состояние осталось бы старым, а эффект запускается заново.
 * useLayoutEffect — до первой отрисовки: части не успевают мелькнуть до старта анимаций.
 */
export function HomeIntro() {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const root = ref.current?.closest("main");
    const documentLoad = isHomeDocumentLoad();

    if (isHomeIntroPlayed()) {
      // Ушли посреди сплэша и сразу вернулись — класс, который прячет части, мог остаться.
      finishIntro();
      if (!documentLoad) restoreHomeScroll();
      return trackHomeScroll();
    }

    let cancelMark = () => {};
    const markPlayed = () => {
      cancelMark();
      cancelMark = markHomeIntroPlayed();
    };

    // Из кейса пришли с его прокруткой, а показ начинается сверху.
    if (!documentLoad) window.scrollTo({ top: 0, behavior: "instant" });

    let stopIntro: () => void;
    if (root && shouldPlaySplash(documentLoad)) {
      stopIntro = runSplash(root, markPlayed);
    } else {
      stopIntro = runHomeIntro();
      clearSplashFade();
      markPlayed();
    }
    const stopTracking = trackHomeScroll();
    return () => {
      cancelMark();
      stopIntro();
      stopTracking();
    };
  }, []);

  return <span ref={ref} hidden />;
}
