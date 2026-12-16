/**
 * Появление рядов фото и макетов ([data-reveal]) на странице кейса при скролле.
 * Здесь только состояние ряда, сама анимация — в globals.css ([data-reveal-state]).
 *
 * Изначально все ряды видны: прячет их этот код, и только те, что ниже экрана. Поэтому первый
 * экран не мигает, а без скрипта страница остаётся целой.
 */

const STATE_ATTRIBUTE = "data-reveal-state";

/** Какая доля высоты ряда должна показаться из-за нижнего края экрана; вычет — на округление в Safari. */
const VISIBLE_PART = 0.3 - 0.005;

/**
 * Зона наблюдения уходит далеко вверх: всё, что выше экрана, считается видимым. Ряд не прячется,
 * уходя вверх, и появляется, даже если его перескочили (якорь, End) или он выше самого экрана.
 */
const ROOT_MARGIN = "1000000px 0px 0px 0px";

/** Следит за рядами внутри root; возвращает функцию остановки, после неё все ряды видны. */
export function runCaseReveal(root: ParentNode): () => void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  const rows = Array.from(root.querySelectorAll("[data-reveal]"));
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        if (!isIntersecting) target.setAttribute(STATE_ATTRIBUTE, "hidden");
        else if (intersectionRatio >= VISIBLE_PART && target.hasAttribute(STATE_ATTRIBUTE)) {
          target.setAttribute(STATE_ATTRIBUTE, "shown");
        }
      }
    },
    { rootMargin: ROOT_MARGIN, threshold: [0, VISIBLE_PART] },
  );
  rows.forEach((row) => observer.observe(row));

  return () => {
    observer.disconnect();
    rows.forEach((row) => row.removeAttribute(STATE_ATTRIBUTE));
  };
}
