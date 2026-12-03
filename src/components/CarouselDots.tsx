"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";

/** Допуск, px: дробные scrollLeft и субпиксельные ширины не дают ровно 0 или max. */
const EDGE_TOLERANCE = 2;

export interface CarouselScrollState {
  /** Сколько точек — страниц у ленты. */
  positions: number;
  active: number;
  atStart: boolean;
  atEnd: boolean;
}

/**
 * Положение горизонтальной ленты со scroll-snap для точек и кнопок карусели.
 * Считается только по скроллу и ресайзу ленты, поэтому одинаково работает
 * для кликов, свайпа, трекпада, колеса и клавиатуры.
 *
 * getStep — шаг ленты, px: расстояние между началами соседних позиций.
 * Точек столько, сколько у ленты позиций. Активная — ближайшая к scrollLeft,
 * в конце ленты — последняя.
 * initialPositions — сколько точек рендерить до первого замера (на сервере),
 * чтобы при гидрации ничего не прыгало.
 *
 * Возвращает состояние, onScroll для ленты и прокрутку к позиции и на шаг.
 */
export function useCarouselScroll(
  trackRef: RefObject<HTMLElement | null>,
  getStep: () => number,
  initialPositions: number,
) {
  const [state, setState] = useState<CarouselScrollState>({
    positions: initialPositions,
    active: 0,
    atStart: true,
    atEnd: false,
  });

  const update = useCallback(() => {
    const track = trackRef.current;
    const step = getStep();
    if (!track || !step) return;
    const max = track.scrollWidth - track.clientWidth;
    const left = track.scrollLeft;
    const scrollable = max > EDGE_TOLERANCE;
    const positions = scrollable ? Math.ceil((max - EDGE_TOLERANCE) / step) + 1 : 1;
    const atStart = left <= EDGE_TOLERANCE;
    const atEnd = !scrollable || left >= max - EDGE_TOLERANCE;
    const active = atEnd ? positions - 1 : Math.min(positions - 1, Math.round(left / step));
    setState((prev) =>
      prev.positions === positions &&
      prev.active === active &&
      prev.atStart === atStart &&
      prev.atEnd === atEnd
        ? prev
        : { positions, active, atStart, atEnd },
    );
  }, [trackRef, getStep]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(track);
    return () => observer.disconnect();
  }, [trackRef, update]);

  const scrollBehavior = (): ScrollBehavior =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

  /** На один шаг в сторону; scroll-snap доводит ленту до начала позиции. */
  const scrollByStep = (direction: -1 | 1) => {
    trackRef.current?.scrollBy({ left: direction * getStep(), behavior: scrollBehavior() });
  };

  const scrollToPosition = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    track.scrollTo({ left: Math.min(index * getStep(), max), behavior: scrollBehavior() });
  };

  return { state, onScroll: update, scrollByStep, scrollToPosition };
}

/**
 * Точки карусели (Figma 7499:3290): неактивная 8×8 #d9d9d9, активная 30×8
 * с градиентом, между точками 8px; ширина меняется плавно. Точка — кнопка,
 * клик прокручивает ленту к своей позиции. До sm зона нажатия увеличена
 * до 44px по высоте (before:).
 */
export function CarouselDots({
  count,
  active,
  onSelect,
  itemLabel,
}: {
  count: number;
  active: number;
  onSelect: (index: number) => void;
  /** Подпись кнопки для скринридеров: «Страница 1 из 4». */
  itemLabel: (index: number, count: number) => string;
}) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          onClick={() => onSelect(index)}
          aria-label={itemLabel(index, count)}
          aria-current={index === active ? "true" : undefined}
          className={`relative h-indicator rounded-indicator transition-[width,background-color] duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transition-none max-sm:before:absolute max-sm:before:-inset-x-1 max-sm:before:-inset-y-[18px] ${
            index === active ? "w-indicator-active bg-(image:--gradient-indicator)" : "w-indicator bg-indicator"
          }`}
        />
      ))}
    </div>
  );
}
