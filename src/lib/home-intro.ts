/**
 * Интро главной при загрузке (Web Animations API, без rAF и библиотек).
 * Блоки «проявляются», как фотография: почти без движения, по описанию слева
 * направо проходит волна блюра.
 *
 * Части страницы размечены [data-intro-part]:
 *   bar     — блок имени и кнопка звуков: opacity + подъём 6px, 700ms, с 0;
 *   label   — «3+ лет в …»: opacity + подъём 6px, 600ms, с 250ms;
 *   hero    — описание; анимируются его слова [data-word]: opacity и blur(7px) → 0,
 *             750ms на слово, с 550ms, шаг 18ms. Без transform — переносы не сдвигаются;
 *   cta     — «Открыт к предложениям» и кнопки контактов: opacity + подъём 10px, 600ms,
 *             старт за 500ms до конца последнего слова, шаг 80ms;
 *   section — «Кейсы», карточки, футер: только opacity, 800ms, старт за 150ms
 *             до конца кнопок, шаг 150ms.
 *
 * Анимации идут с fill: "backwards": стартовое состояние держится с момента создания,
 * а после конца стиль снимается — текст снова рисуется чётко, без filter.
 */

/** Класс на <html>, который прячет части интро до старта анимаций (см. globals.css). */
export const PRE_ANIM_CLASS = "pre-anim";

/** Через сколько снять pre-anim, если JS не запустил интро. */
const FAILSAFE_MS = 2000;

/**
 * Инлайн-скрипт для <head>: прячет части интро ещё до первой отрисовки, только на главной.
 * Если JS не дойдёт до интро, через 2 секунды страница покажется как есть.
 */
export const PRE_ANIM_SCRIPT = `(function(){if(location.pathname!=="/")return;var d=document.documentElement;d.classList.add("${PRE_ANIM_CLASS}");setTimeout(function(){d.classList.remove("${PRE_ANIM_CLASS}")},${FAILSAFE_MS})})();`;

const EASE_MAIN = "cubic-bezier(0.23, 1, 0.32, 1)";
const EASE_LATE = "cubic-bezier(0.25, 1, 0.5, 1)";

/** Страховка: через столько после расчётного конца все анимации доводятся до конца. */
const SAFETY_MS = 1500;

type Step = {
  element: Element;
  keyframes: Keyframe[];
  duration: number;
  delay: number;
  easing: string;
};

const rise = (px: number): Keyframe[] => [
  { opacity: 0, transform: `translateY(${px}px)` },
  { opacity: 1, transform: "translateY(0)" },
];
const develop: Keyframe[] = [
  { opacity: 0, filter: "blur(7px)" },
  { opacity: 1, filter: "blur(0)" },
];
const fade: Keyframe[] = [{ opacity: 0 }, { opacity: 1 }];

function parts(root: ParentNode, name: string): Element[] {
  return Array.from(root.querySelectorAll(`[data-intro-part="${name}"]`));
}

/** Расписание интро: все шаги с задержками от старта. */
function schedule(root: ParentNode): Step[] {
  const steps: Step[] = [];
  const add = (elements: Element[], keyframes: Keyframe[], duration: number, start: number, stagger: number, easing: string) => {
    elements.forEach((element, index) => {
      steps.push({ element, keyframes, duration, delay: start + index * stagger, easing });
    });
    return elements.length === 0 ? start : start + (elements.length - 1) * stagger + duration;
  };

  add(parts(root, "bar"), rise(6), 700, 0, 0, EASE_MAIN);
  add(parts(root, "label"), rise(6), 600, 250, 0, EASE_MAIN);

  const words = parts(root, "hero").flatMap((hero) => Array.from(hero.querySelectorAll("[data-word]")));
  const heroEnd = add(words, develop, 750, 550, 18, EASE_MAIN);

  const ctaEnd = add(parts(root, "cta"), rise(10), 600, heroEnd - 500, 80, EASE_MAIN);
  add(parts(root, "section"), fade, 800, ctaEnd - 150, 150, EASE_LATE);

  return steps;
}

function finishIntro(): void {
  const html = document.documentElement;
  html.classList.remove(PRE_ANIM_CLASS);
  html.dataset.intro = "done";
  window.dispatchEvent(new Event("intro:done"));
}

/** Запускает интро; возвращает функцию остановки (для размонтирования). */
function play(root: ParentNode): () => void {
  const steps = schedule(root);
  const animations = steps.map(({ element, keyframes, duration, delay, easing }) =>
    element.animate(keyframes, { duration, delay, easing, fill: "backwards" }),
  );
  // Тот же тик: стартовые кадры уже держат части скрытыми, класс больше не нужен.
  document.documentElement.classList.remove(PRE_ANIM_CLASS);

  let stopped = false;
  const total = Math.max(0, ...steps.map(({ duration, delay }) => duration + delay));
  const safety = setTimeout(() => animations.forEach((animation) => animation.finish()), total + SAFETY_MS);

  Promise.all(animations.map((animation) => animation.finished))
    .then(() => {
      if (!stopped) finishIntro();
    })
    // Отмена при размонтировании отклоняет finished — это не ошибка.
    .catch(() => {})
    .finally(() => clearTimeout(safety));

  return () => {
    stopped = true;
    clearTimeout(safety);
    animations.forEach((animation) => animation.cancel());
  };
}

/**
 * Интро уже показано на этой загрузке страницы. Переменная модуля, а не sessionStorage:
 * переходы внутри сайта её сохраняют, а новая вкладка и F5 сбрасывают — интро снова играет.
 */
let introPlayed = false;

/** Как появляется главная: полное интро или как контент кейса (src/lib/case-reveal.ts). */
export type HomeIntroVariant = "intro" | "case";

export function getHomeIntroVariant(): HomeIntroVariant {
  return introPlayed ? "case" : "intro";
}

/**
 * Отмечает интро показанным через кадр после старта. Не сразу: в dev StrictMode
 * монтирует эффект дважды подряд, и второй запуск иначе принял бы интро за уже сыгранное.
 * Возвращает отмену — для размонтирования до первого кадра.
 */
export function markHomeIntroPlayed(): () => void {
  const frame = requestAnimationFrame(() => {
    introPlayed = true;
  });
  return () => cancelAnimationFrame(frame);
}

/**
 * Интро главной. Без анимации (prefers-reduced-motion) всё сразу видно.
 * Вкладка открыта в фоне — контент показывается сразу, интро играет,
 * когда вкладку впервые откроют.
 */
export function runHomeIntro(root: ParentNode = document): () => void {
  const html = document.documentElement;
  delete html.dataset.intro;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finishIntro();
    return () => {};
  }

  if (document.visibilityState === "visible") return play(root);

  html.classList.remove(PRE_ANIM_CLASS);
  let stop = () => {};
  const onVisible = () => {
    if (document.visibilityState !== "visible") return;
    document.removeEventListener("visibilitychange", onVisible);
    stop = play(root);
  };
  document.addEventListener("visibilitychange", onVisible);

  return () => {
    document.removeEventListener("visibilitychange", onVisible);
    stop();
  };
}
