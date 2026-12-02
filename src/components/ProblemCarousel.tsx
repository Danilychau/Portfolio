"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { CaseProblemCarouselContent } from "@/data/types";

type ProblemCarouselProps = CaseProblemCarouselContent["carousel"];

/** Допуск, px: дробные scrollLeft и субпиксельные ширины не дают ровно 0 или max. */
const EDGE_TOLERANCE = 2;

/**
 * С sm лента листается страницами по 3 экрана (Figma: 3 телефона в колонке).
 * Ниже sm мобильного макета нет — экраны 175px листаются по одному, как раньше.
 */
const PER_PAGE = 3;
const PAGED_MEDIA = "(min-width: 640px)";

interface ScrollState {
  /** Точек столько, сколько у ленты страниц (с sm — по 3 экрана, ниже — позиций по одному). */
  positions: number;
  active: number;
  atStart: boolean;
  atEnd: boolean;
}

/**
 * Карусель экранов блока «Проблема» (Figma 7499:3290, слайды — 7505:4864):
 * телефоны через 13px, нативный горизонтальный скролл со scroll-snap.
 *
 * С sm — страницы по 3 экрана: ширина экрана (100% − 2 × 13px) / 3, т.е. три
 * телефона ровно заполняют колонку (в макете 3 × 175 + 2 × 13 = 551 при колонке
 * 550 — третий телефон обрезался на 1px). Привязка snap — у первого экрана
 * каждой страницы. Последняя страница добивается пустыми слотами справа,
 * чтобы до неё можно было доскроллить и экран 10 встал в первый слот.
 * Под ней точки (активная 30×8 с градиентом, остальные 8×8), поверх по краям —
 * кнопки «Назад» и «Вперёд» 44×44.
 *
 * Состояние кнопок и точек считается только по положению ленты (scroll и
 * ресайз), поэтому одинаково работает для кликов, свайпа, трекпада, колеса
 * и клавиатуры. В начале «Назад» скрыта, в конце скрыта «Вперёд»; если всё
 * помещается без прокрутки — скрыты обе.
 */
export function ProblemCarousel({ label, prevLabel, nextLabel, slides }: ProblemCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pageCount = Math.ceil(slides.length / PER_PAGE);
  const emptySlots = pageCount * PER_PAGE - slides.length;
  const [state, setState] = useState<ScrollState>({
    positions: pageCount,
    active: 0,
    atStart: true,
    atEnd: false,
  });

  /**
   * Шаг ленты — страница: расстояние от первого экрана страницы до первого
   * экрана следующей (с sm — 3 × (экран + gap), ниже — экран + gap).
   */
  const getStep = useCallback(() => {
    const items = trackRef.current?.children;
    if (!items || items.length < 2) return 0;
    const perPage = window.matchMedia(PAGED_MEDIA).matches ? PER_PAGE : 1;
    const next = items[Math.min(perPage, items.length - 1)] as HTMLElement;
    return next.offsetLeft - (items[0] as HTMLElement).offsetLeft;
  }, []);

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
      prev.positions === positions && prev.active === active && prev.atStart === atStart && prev.atEnd === atEnd
        ? prev
        : { positions, active, atStart, atEnd },
    );
  }, [getStep]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(track);
    return () => observer.disconnect();
  }, [update]);

  const scrollBehavior = (): ScrollBehavior =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

  /** На одну страницу в сторону; scroll-snap доводит ленту до начала страницы. */
  const scrollByStep = (direction: -1 | 1) => {
    trackRef.current?.scrollBy({ left: direction * getStep(), behavior: scrollBehavior() });
  };

  const scrollToPosition = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    track.scrollTo({ left: Math.min(index * getStep(), max), behavior: scrollBehavior() });
  };

  const showPrev = !state.atStart;
  const showNext = !state.atEnd;

  return (
    <div className="flex flex-col items-center gap-carousel-dots">
      <div className="relative w-full">
        <div
          ref={trackRef}
          onScroll={update}
          role="region"
          aria-roledescription="карусель"
          aria-label={label}
          tabIndex={0}
          className="flex snap-x snap-mandatory items-start gap-case-screens overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground [&::-webkit-scrollbar]:hidden"
        >
          {slides.map(({ image, caption }, index) => (
            <div
              key={image.src}
              role="group"
              aria-roledescription="слайд"
              aria-label={`${index + 1} из ${slides.length}`}
              className={`flex w-carousel-slide shrink-0 snap-start flex-col items-center sm:w-(--carousel-slide-paged) ${
                index % PER_PAGE === 0 ? "" : "sm:snap-align-none"
              }`}
            >
              <picture className="block aspect-case-screen w-full">
                {image.webpSrcSet && <source type="image/webp" srcSet={image.webpSrcSet} />}
                {/* Мимо next/image: точный экспорт из макета @2x/@3x, без оптимизатора */}
                <img
                  src={image.src}
                  srcSet={image.srcSet}
                  width={image.width}
                  height={image.height}
                  alt={image.alt}
                  loading={index < PER_PAGE ? "eager" : "lazy"}
                  decoding="async"
                  draggable={false}
                  className="block size-full"
                />
              </picture>
              {caption && (
                // Ширина и отступ подписи у слайдов разные — значения из макета
                <p className="text-center text-caption" style={{ width: caption.width, marginTop: caption.offset }}>
                  {caption.text}
                </p>
              )}
            </div>
          ))}
          {/* Пустые слоты последней страницы (с sm): экран 10 стоит первым, справа пусто */}
          {Array.from({ length: emptySlots }, (_, index) => (
            <div key={`empty-${index}`} aria-hidden="true" className="hidden shrink-0 sm:block sm:w-(--carousel-slide-paged)" />
          ))}
        </div>

        <NavButton direction="prev" label={prevLabel} visible={showPrev} onClick={() => scrollByStep(-1)} />
        <NavButton direction="next" label={nextLabel} visible={showNext} onClick={() => scrollByStep(1)} />
      </div>

      {state.positions > 1 && (
        <div className="flex items-center gap-2">
          {Array.from({ length: state.positions }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => scrollToPosition(index)}
              aria-label={`Страница ${index + 1} из ${state.positions}`}
              aria-current={index === state.active ? "true" : undefined}
              className={`h-indicator rounded-indicator transition-[width,background-color] duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transition-none ${
                index === state.active ? "w-indicator-active bg-(image:--gradient-indicator)" : "w-indicator bg-indicator"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Круглая кнопка 44×44 (Figma 7499:3332): фон control, тень и внутренний блик,
 * шеврон 18×18. «Назад» — зеркальная копия «Вперёд»: слева, шеврон повёрнут.
 * Скрытая кнопка остаётся в вёрстке (opacity 0, без кликов и фокуса) — ничего не прыгает.
 */
function NavButton({
  direction,
  label,
  visible,
  onClick,
}: {
  direction: "prev" | "next";
  label: string;
  visible: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`absolute top-carousel-nav flex size-11 items-center justify-center rounded-full bg-control text-on-dark shadow-control transition-[opacity,scale] duration-200 ease-out hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transition-none ${
        direction === "prev" ? "left-0" : "right-0"
      } ${visible ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <span
        aria-hidden="true"
        className={`size-[18px] bg-current mask-(--icon-next) mask-size-[100%_100%] mask-no-repeat ${
          direction === "prev" ? "rotate-180" : ""
        }`}
      />
    </button>
  );
}
