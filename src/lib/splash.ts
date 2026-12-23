/**
 * Сплэш главной: появляется аватар, рядом по буквам проявляется имя, и вся строка улетает
 * в шапку. Размер сразу как в шапке, летит только сдвиг.
 * До sm строка по центру экрана, от sm — в колонке над своим местом в шапке и летит строго вверх.
 * Web Animations API, как и интро.
 *
 * Двигается сама строка шапки (src/components/Intro.tsx), копий нет:
 *   data-splash-row  — строка: общий сдвиг аватара и имени;
 *   data-splash-pop  — появление аватара;
 *   data-splash-name — имя. Пока оно проявляется, поверх лежат отдельные буквы (splitLetters).
 * Место имени в строке занято с самого начала, поэтому по вертикали ничего не сдвигается.
 * Анимации кончаются на месте из вёрстки и снимаются — строка садится ровно туда.
 *
 * Состояние — атрибут data-splash на <html> (стили в globals.css):
 *   wait — ждём шрифты, аватар или открытия вкладки: скрыто всё;
 *   play — видны только аватар и имя;
 *   land — пошло интро страницы, строка ещё садится; скролл пока заблокирован;
 *   fade — prefers-reduced-motion: вместо сплэша страница коротко проявляется (CSS).
 */

import { DEVELOP } from "@/lib/develop";
import { finishIntro, PRE_ANIM_CLASS, runHomeIntro } from "@/lib/home-intro";

/** Тайминги (мс) и положение сплэша. */
export const SPLASH = {
  /** Аватар растёт, [начало, конец] от старта. С того же начала он проявляется из блюра (DEVELOP). */
  avatarIn: [100, 600],
  /** Начало проявления имени; длительность буквы — из DEVELOP. Аватар в это время уходит влево. */
  nameStart: 450,
  /** Задержка между буквами. */
  letterStagger: 25,
  /** Строка стоит неподвижно: от конца проявления последней буквы до старта полёта. */
  pause: 0,
  /** Полёт в шапку. */
  fly: 700,
  /** Старт интро остальной страницы, от начала полёта. Первой идёт должность. */
  pageIntro: 450,
  /** Клик, тап или клавиша: за сколько строка встаёт на место. */
  skip: 250,
  /** Проявление страницы при prefers-reduced-motion. */
  reducedFade: 300,
  /** Дольше этого шрифты и аватар не ждём. */
  maxWait: 1500,

  /** Середина строки по вертикали, % от 100dvh. По горизонтали: до sm — центр экрана, дальше — колонка шапки. */
  centerY: 45,
  /** Стартовый масштаб аватара. */
  avatarFrom: 0.7,

  /** Брейкпоинт sm из Tailwind: отсюда строка не сдвигается по X. */
  columnFrom: "(width >= 40rem)",

  easePop: "cubic-bezier(0.34, 1.15, 0.64, 1)",
  easeReveal: "cubic-bezier(0.22, 1, 0.36, 1)",
  easeFly: "cubic-bezier(0.7, 0, 0.2, 1)",
} as const;

/**
 * Инлайн-скрипт для <head>, после PRE_ANIM_SCRIPT и только если тот решил, что показ будет:
 * — prefers-reduced-motion: проявление должно начаться с первой отрисовки;
 * — иначе при рефреше страница открывается сверху, даже если была прокручена: сплэш садится
 *   в шапку, и она должна быть на экране. После загрузки браузер снова помнит прокрутку сам.
 */
export const SPLASH_SCRIPT = `(function(){if(!document.documentElement.classList.contains("${PRE_ANIM_CLASS}")||location.hash)return;if(matchMedia("(prefers-reduced-motion: reduce)").matches){var d=document.documentElement;d.style.setProperty("--splash-fade","${SPLASH.reducedFade}ms");d.dataset.splash="fade";return}var n=performance.getEntriesByType("navigation")[0];if(n&&n.type==="reload"){history.scrollRestoration="manual";addEventListener("load",function(){setTimeout(function(){history.scrollRestoration="auto"})})}})();`;

/** Кадр дорожки: время в мс, стиль и кривая до следующего кадра. */
type Stop = { at: number; style: Keyframe; easing?: string };

function setState(state: "wait" | "play" | "land" | null): void {
  const html = document.documentElement;
  if (state) html.dataset.splash = state;
  else delete html.dataset.splash;
}

/**
 * Кладёт поверх имени отдельные буквы, а само имя прячет: в разметке и для скринридеров оно
 * остаётся одной строкой. Места букв измерены в целом слове, поэтому кернинг и пробел не меняются.
 */
function splitLetters(name: HTMLElement): { letters: HTMLElement[]; restore: () => void } {
  const overlay = document.createElement("span");
  overlay.setAttribute("aria-hidden", "true");
  overlay.style.cssText = "position:absolute;inset:0;white-space:pre";
  const text = name.firstChild;
  const { left } = name.getBoundingClientRect();
  const range = document.createRange();

  const letters = Array.from(text?.textContent ?? "").flatMap((char, index) => {
    if (!text || !char.trim()) return [];
    range.setStart(text, index);
    range.setEnd(text, index + 1);
    const letter = document.createElement("span");
    letter.textContent = char;
    letter.style.cssText = `position:absolute;top:0;left:${range.getBoundingClientRect().left - left}px`;
    return [letter];
  });
  overlay.append(...letters);
  name.after(overlay);
  name.style.opacity = "0";

  return {
    letters,
    restore: () => {
      overlay.remove();
      name.style.removeProperty("opacity");
    },
  };
}

/**
 * Место строки в центре сплэша. Центрирует flex: на миг ставим в сцену пустышку размером со строку
 * и берём её координаты. Сцена вдвое выше centerY, поэтому её середина — ровно на centerY.
 * 100vw, а не 100%: иначе место под полосу прокрутки сдвинуло бы центр влево.
 */
function measureCentered({ width, height }: DOMRect): DOMRect {
  const stage = document.createElement("div");
  stage.style.cssText = `position:fixed;top:0;left:0;width:100vw;height:${SPLASH.centerY * 2}dvh;display:flex;align-items:center;justify-content:center;visibility:hidden`;
  const ghost = document.createElement("div");
  ghost.style.cssText = `flex:none;width:${width}px;height:${height}px`;
  stage.append(ghost);
  document.body.append(stage);
  const rect = ghost.getBoundingClientRect();
  stage.remove();
  return rect;
}

/** До целых физических пикселей: текст рисуется на той же сетке, что и после посадки. */
function snap(value: number): number {
  return Math.round(value * window.devicePixelRatio) / window.devicePixelRatio;
}

/** Одна анимация на весь путь слоя; после последнего кадра стиль снимается сам. */
function animateTrack(element: HTMLElement, stops: Stop[]): Animation {
  const duration = stops[stops.length - 1].at;
  const keyframes = stops.map(({ at, style, easing = "linear" }) => ({ ...style, easing, offset: at / duration }));
  return element.animate([{ ...keyframes[0], offset: 0 }, ...keyframes], { duration, fill: "backwards" });
}

const zoom = (value: number): Keyframe => ({ transform: `scale(${value})` });
const shift = (x: number, y: number): Keyframe => ({ transform: `translate(${x}px, ${y}px)` });

function isReload(): boolean {
  const [entry] = performance.getEntriesByType("navigation");
  return entry instanceof PerformanceNavigationTiming && entry.type === "reload";
}

/**
 * Показывать ли сплэш, если появление главной ещё не показывали. Из кейса — всегда. После
 * загрузки документа (documentLoad) — если страница стоит сверху и ещё не была видна.
 */
export function shouldPlaySplash(documentLoad: boolean): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (window.location.hash) return false;
  if (!documentLoad) return true;
  if (!document.documentElement.classList.contains(PRE_ANIM_CLASS)) return false;
  // Прокрутку браузер мог восстановить ещё до скрипта в <head>. Контент скрыт — прыжка не видно.
  if (isReload()) window.scrollTo({ top: 0, behavior: "instant" });
  return window.scrollY === 0;
}

/** Снимает проявление для prefers-reduced-motion, иначе оно повторится при возврате на главную. */
export function clearSplashFade(): void {
  if (document.documentElement.dataset.splash !== "fade") return;
  setTimeout(() => setState(null), SPLASH.reducedFade);
}

function whenVisible(signal: AbortSignal): Promise<void> {
  if (document.visibilityState === "visible") return Promise.resolve();
  return new Promise((resolve) => {
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.visibilityState === "visible") resolve();
      },
      { signal },
    );
  });
}

async function whenReady(avatar: HTMLImageElement | null): Promise<void> {
  const assets = Promise.all([document.fonts.ready, avatar?.decode().catch(() => {})]);
  await Promise.race([assets, new Promise((resolve) => setTimeout(resolve, SPLASH.maxWait))]);
}

/**
 * Запускает сплэш, а внутри него — интро страницы. Возвращает остановку (для размонтирования).
 * onShown — аватар начал появляться. Раньше отмечать показ нельзя: в dev StrictMode
 * может перезапустить эффект и через несколько кадров. Вызывается один или несколько раз.
 */
export function runSplash(root: HTMLElement, onShown: () => void): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  let animations: Animation[] = [];
  let restoreName = () => {};
  let stopIntro: (() => void) | null = null;

  const startIntro = () => {
    onShown();
    stopIntro ??= runHomeIntro(root, { headerShown: true });
  };
  const cancelAnimations = () => {
    animations.forEach((animation) => animation.cancel());
    animations = [];
  };
  /** Конец сплэша: строка на месте, скролл открыт. */
  const settle = () => {
    controller.abort();
    cancelAnimations();
    restoreName();
    setState(null);
  };
  /** Аварийный выход: сразу обычное интро, как без сплэша. */
  const giveUp = () => {
    settle();
    onShown();
    stopIntro = runHomeIntro(root);
  };

  const play = () => {
    const row = root.querySelector<HTMLElement>("[data-splash-row]");
    const pop = root.querySelector<HTMLElement>("[data-splash-pop]");
    const name = root.querySelector<HTMLElement>("[data-splash-name]");
    if (!row || !pop || !name) return giveUp();

    // Анимаций ещё нет, в том числе подъёма обёртки, — это чистое место из вёрстки.
    const rect = row.getBoundingClientRect();
    const avatarWidth = pop.getBoundingClientRect().width;
    const { letters, restore } = splitLetters(name);
    restoreName = restore;

    // Сдвиги из шапки до места на сплэше.
    const target = measureCentered(rect);
    const y = snap(target.top - rect.top);
    // От sm сдвига по X нет вовсе: строка и так стоит в колонке шапки.
    const inColumn = window.matchMedia(SPLASH.columnFrom).matches;
    /** Пока имени нет, до sm по центру экрана стоит сам аватар. */
    const aloneX = inColumn ? 0 : snap(target.left + (rect.width - avatarWidth) / 2 - rect.left);
    const alone = shift(aloneX, y);
    const settled = shift(inColumn ? 0 : snap(target.left - rect.left), y);
    const landed = shift(0, 0);

    const nameEnd = SPLASH.nameStart + Math.max(0, letters.length - 1) * SPLASH.letterStagger + DEVELOP.duration;
    const flyStart = nameEnd + SPLASH.pause;

    const develop = letters.map((letter, index) =>
      letter.animate(DEVELOP.keyframes, {
        duration: DEVELOP.duration,
        easing: DEVELOP.easing,
        delay: SPLASH.nameStart + index * SPLASH.letterStagger,
        fill: "backwards",
      }),
    );
    // Проявились — возвращаем цельное имя, летит уже оно.
    Promise.all(develop.map((animation) => animation.finished))
      .then(restoreName)
      // Отмена отклоняет finished — это не ошибка.
      .catch(() => {});

    animations = [
      ...develop,
      animateTrack(row, [
        { at: SPLASH.nameStart, style: alone, easing: SPLASH.easeReveal },
        { at: nameEnd, style: settled },
        { at: flyStart, style: settled, easing: SPLASH.easeFly },
        { at: flyStart + SPLASH.fly, style: landed },
      ]),
      animateTrack(pop, [
        { at: SPLASH.avatarIn[0], style: zoom(SPLASH.avatarFrom), easing: SPLASH.easePop },
        { at: SPLASH.avatarIn[1], style: zoom(1) },
      ]),
      // Аватар — «нулевая буква»: проявляется как имя, отдельно от масштаба с его перелётом.
      pop.animate(DEVELOP.keyframes, {
        duration: DEVELOP.duration,
        easing: DEVELOP.easing,
        delay: SPLASH.avatarIn[0],
        fill: "backwards",
      }),
    ];
    // Пустая анимация вместо setTimeout: идёт по тем же часам, что и полёт.
    const introTimer = root.animate(null, { duration: flyStart + SPLASH.pageIntro });
    animations.push(introTimer);
    setState("play");
    const shown = setTimeout(onShown, SPLASH.avatarIn[0]);
    signal.addEventListener("abort", () => clearTimeout(shown));

    introTimer.finished
      .then(() => {
        startIntro();
        setState("land");
      })
      // Отмена отклоняет finished — это не ошибка.
      .catch(() => {});
    Promise.all(animations.map((animation) => animation.finished))
      .then(settle)
      .catch(() => {});

    const skip = () => {
      skipControls.abort();
      const { transform: rowTransform } = getComputedStyle(row);
      // Аватара ещё не видно — лететь нечему, строка проявляется сразу в шапке.
      const rowFrom = getComputedStyle(pop).opacity === "0" ? landed : { transform: rowTransform };
      const reveals = [pop, ...letters.filter((letter) => letter.isConnected)].map((element) => {
        const { transform, opacity, filter } = getComputedStyle(element);
        return { element, from: { transform: opacity === "0" ? "none" : transform, opacity, filter } };
      });

      cancelAnimations();
      const timing: KeyframeAnimationOptions = { duration: SPLASH.skip, easing: SPLASH.easeReveal, fill: "both" };
      animations = [
        row.animate([rowFrom, landed], timing),
        ...reveals.map(({ element, from }) =>
          element.animate([from, { transform: "none", opacity: 1, filter: "none" }], timing),
        ),
      ];
      startIntro();
      setState("land");
      Promise.all(animations.map((animation) => animation.finished))
        .then(settle)
        .catch(() => {});
    };

    const skipControls = new AbortController();
    signal.addEventListener("abort", () => skipControls.abort());
    window.addEventListener("pointerdown", skip, { signal: skipControls.signal });
    window.addEventListener("keydown", skip, { signal: skipControls.signal });
    window.addEventListener(
      "resize",
      () => {
        // Телефоны шлют resize и без смены размера.
        if (window.innerWidth === size.width && window.innerHeight === size.height) return;
        settle();
        startIntro();
        stopIntro?.();
        finishIntro();
      },
      { signal },
    );
    const size = { width: window.innerWidth, height: window.innerHeight };
  };

  setState("wait");
  whenVisible(signal)
    .then(() => whenReady(root.querySelector<HTMLImageElement>("[data-splash-pop] img")))
    .then(() => {
      if (!signal.aborted) play();
    })
    .catch(() => {
      if (!signal.aborted) giveUp();
    });

  return () => {
    settle();
    stopIntro?.();
  };
}
