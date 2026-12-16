import Lenis from "lenis";

import { isWebKit } from "@/lib/webkit";

/** Плавная прокрутка Chrome по замерам: √(путь в px) кадров по 1/60 с и кривая cubic-bezier(0.4, 0, 0, 1). */
const FRAME_MS = 1000 / 60;

/** Доля пути по доле времени. */
function ease(progress: number): number {
  const bezier = (t: number, p1: number, p2: number) =>
    3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 20; i++) {
    const mid = (low + high) / 2;
    if (bezier(mid, 0.4, 0) < progress) low = mid;
    else high = mid;
  }
  return bezier((low + high) / 2, 0, 1);
}

const running = new WeakMap<Element, () => void>();

/** Человек сам взялся за прокрутку — анимация уступает. */
const INTERRUPT_EVENTS = ["wheel", "touchstart", "keydown"] as const;

/**
 * Прокрутка с кривой и длительностью Chrome для Safari: его собственная
 * behavior: "smooth" проходит любой путь примерно за 0,2 с и выглядит прыжком.
 * owner — элемент, без которого прокрутка теряет смысл: перестал отображаться (ушли со страницы) — стоп.
 */
function animateScroll(scroller: Element, axis: "scrollTop" | "scrollLeft", to: number, owner: Element) {
  running.get(scroller)?.();

  const from = scroller[axis];
  // Safari отбрасывает дробную часть позиции, а не округляет.
  const target = Math.round(to);
  const delta = target - from;
  if (Math.abs(delta) < 1) return;

  const duration = Math.sqrt(Math.abs(delta)) * FRAME_MS;
  const style = scroller instanceof HTMLElement ? scroller.style : null;
  // Со scroll-snap каждый промежуточный кадр притягивался бы к ближайшей позиции.
  if (style) style.scrollSnapType = "none";

  let frame = 0;
  let start: number | null = null;
  const stop = () => {
    cancelAnimationFrame(frame);
    if (style) style.scrollSnapType = "";
    INTERRUPT_EVENTS.forEach((type) => window.removeEventListener(type, stop));
    running.delete(scroller);
  };
  const step = (now: number) => {
    // Next прячет прежнюю страницу, а не удаляет: isConnected остался бы true.
    if (owner.getClientRects().length === 0) return stop();
    start ??= now;
    const progress = Math.min(1, (now - start) / duration);
    scroller[axis] = progress === 1 ? target : from + delta * ease(progress);
    if (progress === 1) stop();
    else frame = requestAnimationFrame(step);
  };

  running.set(scroller, stop);
  INTERRUPT_EVENTS.forEach((type) => window.addEventListener(type, stop, { passive: true }));
  frame = requestAnimationFrame(step);
}

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), Math.max(max, 0));

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Инерционный скролл открытого кейса; на других страницах и при prefers-reduced-motion его нет. */
let lenis: Lenis | null = null;

/** Включает Lenis с настройками по умолчанию; возвращает функцию остановки. */
export function startInertiaScroll(): () => void {
  if (prefersReducedMotion()) return () => {};
  const instance = new Lenis({
    autoRaf: true,
    // Жест вбок отдаём браузеру: иначе карусели не листаются тачпадом, если палец чуть ушёл по вертикали.
    virtualScroll: ({ deltaX, deltaY }) => Math.abs(deltaX) <= Math.abs(deltaY),
  });
  lenis = instance;
  return () => {
    instance.destroy();
    if (lenis === instance) lenis = null;
  };
}

/** Прокручивает страницу к началу элемента с учётом его scroll-margin. */
export function scrollToElement(target: HTMLElement) {
  if (lenis) lenis.scrollTo(target);
  else target.scrollIntoView({ block: "start" });
}

/** Прокручивает ленту со scroll-snap к позиции left. step — расстояние между позициями. */
export function scrollTrackTo(track: HTMLElement, left: number, step: number) {
  const reduced = prefersReducedMotion();
  if (reduced || !isWebKit()) track.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
  else animateTrack(track, left, step);
}

/** Прокручивает ленту со scroll-snap на шаг вперёд или назад. */
export function scrollTrackBy(track: HTMLElement, direction: -1 | 1, step: number) {
  const reduced = prefersReducedMotion();
  if (reduced || !isWebKit()) track.scrollBy({ left: direction * step, behavior: reduced ? "auto" : "smooth" });
  else animateTrack(track, nextPosition(track, direction, step), step);
}

/**
 * Куда ведёт шаг, если кликнули на ходу: с scroll-snap-stop: always Chrome
 * останавливается на ближайшей позиции по направлению, без него считает шаг от текущей.
 */
function nextPosition(track: HTMLElement, direction: -1 | 1, step: number): number {
  const slide = track.firstElementChild;
  if (!slide || getComputedStyle(slide).scrollSnapStop !== "always") return track.scrollLeft + direction * step;
  const page = track.scrollLeft / step;
  return (direction > 0 ? Math.floor(page + 0.01) + 1 : Math.ceil(page - 0.01) - 1) * step;
}

/** Конец прокрутки — ровно на позиции, как после scroll-snap, даже если кликнули на ходу. */
function animateTrack(track: HTMLElement, left: number, step: number) {
  if (!step) return;
  const snapped = Math.round(left / step) * step;
  animateScroll(track, "scrollLeft", clamp(snapped, track.scrollWidth - track.clientWidth), track);
}
