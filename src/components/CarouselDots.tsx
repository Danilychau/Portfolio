"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";

import { scrollTrackBy, scrollTrackTo } from "@/lib/smooth-scroll";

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

  /** На один шаг в сторону; scroll-snap доводит ленту до начала позиции. */
  const scrollByStep = (direction: -1 | 1) => {
    if (trackRef.current) scrollTrackBy(trackRef.current, direction, getStep());
  };

  const scrollToPosition = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const step = getStep();
    const max = track.scrollWidth - track.clientWidth;
    scrollTrackTo(track, Math.min(index * step, max), step);
  };

  return { state, onScroll: update, scrollByStep, scrollToPosition };
}

/**
 * Точки карусели на белой плашке 28px с обводкой 1px: кружки 14×14 через 4px,
 * неактивные серые, активный чёрный — меняется только цвет. При наведении на
 * неактивный вокруг него серое кольцо 1px с зазором 1px (after:); на тач-экранах
 * его нет, hover: в Tailwind работает только при (hover: hover). У активного
 * after: нет совсем, поэтому после клика кольцо пропадает сразу, без затухания.
 *
 * Точка — кнопка, клик прокручивает ленту к своей позиции. Зона нажатия (before:) —
 * до середины зазора и края плашки, до sm — 44px по высоте.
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
    <div className="flex items-center gap-1 rounded-full border border-indicator-border bg-background px-1.75 py-1.5">
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          onClick={() => onSelect(index)}
          aria-label={itemLabel(index, count)}
          aria-current={index === active ? "true" : undefined}
          className={`relative size-indicator shrink-0 rounded-full transition-colors duration-300 ease-out before:absolute before:-inset-x-0.5 before:-inset-y-1.75 first:before:-left-2 last:before:-right-2 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground motion-reduce:transition-none max-sm:before:-inset-y-3.75 ${
            index === active
              ? "cursor-default bg-indicator-active"
              : "cursor-pointer bg-indicator after:pointer-events-none after:absolute after:-inset-0.5 after:rounded-full after:border after:border-indicator after:opacity-0 after:transition-opacity after:duration-150 after:ease-out hover:after:opacity-100 motion-reduce:after:transition-none"
          }`}
        />
      ))}
    </div>
  );
}
