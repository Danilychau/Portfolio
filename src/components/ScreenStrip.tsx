"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

import type { CaseScreenStrip } from "@/data/types";

/** Допуск, px: дробные ширины не дают ровно 0 у scrollWidth − clientWidth. */
const EDGE_TOLERANCE = 1;

/**
 * Лента экранов на подложке (Figma 7525:4675): телефоны 175×362 через 13px,
 * под ними свой скроллбар (трек 4px) и подпись «До».
 *
 * Лента шире подложки и листается нативным горизонтальным скроллом — трекпад,
 * тач и Shift+колесо работают как есть, нативный скроллбар скрыт. Поля 24px
 * подложки — это padding самой ленты, поэтому экраны уезжают под край подложки,
 * а не обрезаются на поле.
 *
 * Мышью: перетаскивание самой ленты, ползунка или клик по треку. Тач остаётся
 * нативным (с инерцией), перетаскивание ленты включается только для мыши.
 * Ползунок двигается из обработчика scroll прямой записью transform — без
 * перерисовки React на каждый кадр.
 */
export function ScreenStrip({ label, screens, caption }: CaseScreenStrip) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(true);

  /** Ширина и положение ползунка по текущему scrollLeft. */
  const sync = useCallback(() => {
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!scroller || !track || !thumb) return;
    const max = scroller.scrollWidth - scroller.clientWidth;
    const trackWidth = track.clientWidth;
    const thumbWidth = trackWidth * (scroller.clientWidth / scroller.scrollWidth);
    const progress = max > 0 ? scroller.scrollLeft / max : 0;
    thumb.style.width = `${thumbWidth}px`;
    thumb.style.transform = `translateX(${progress * (trackWidth - thumbWidth)}px)`;
    setScrollable(max > EDGE_TOLERANCE);
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    if (!scroller || !track) return;
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(scroller);
    observer.observe(track);
    return () => observer.disconnect();
  }, [sync]);

  /** Сколько px скролла приходится на 1px хода ползунка по треку. */
  const scrollPerTrackPx = () => {
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!scroller || !track || !thumb) return 0;
    const free = track.clientWidth - thumb.offsetWidth;
    return free > 0 ? (scroller.scrollWidth - scroller.clientWidth) / free : 0;
  };

  /** Перетаскивание с захватом указателя: onMove получает смещение от точки нажатия. */
  const startDrag = (event: ReactPointerEvent<HTMLElement>, onMove: (dx: number) => void) => {
    const target = event.currentTarget;
    const startX = event.clientX;
    target.setPointerCapture(event.pointerId);
    const move = (e: PointerEvent) => onMove(e.clientX - startX);
    const end = () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", end);
      target.removeEventListener("pointercancel", end);
      delete target.dataset.dragging;
    };
    target.dataset.dragging = "";
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", end);
    target.addEventListener("pointercancel", end);
  };

  /** Мышь тянет ленту: лента идёт за курсором. */
  const onStripPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const scroller = scrollerRef.current;
    if (!scroller || event.pointerType !== "mouse" || event.button !== 0) return;
    event.preventDefault();
    const start = scroller.scrollLeft;
    startDrag(event, (dx) => {
      scroller.scrollLeft = start - dx;
    });
  };

  /**
   * Нажатие на трек: ползунок встаёт серединой под указатель и дальше тянется
   * за ним. Нажатие на сам ползунок — тянется без прыжка.
   */
  const onTrackPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!scroller || !track || !thumb || event.button !== 0) return;
    event.preventDefault();
    const ratio = scrollPerTrackPx();
    if (event.target !== thumb) {
      const trackLeft = track.getBoundingClientRect().left;
      scroller.scrollLeft = (event.clientX - trackLeft - thumb.offsetWidth / 2) * ratio;
    }
    const start = scroller.scrollLeft;
    startDrag(event, (dx) => {
      scroller.scrollLeft = start + dx * ratio;
    });
  };

  return (
    <div className="flex flex-col gap-strip-gap rounded-card bg-card py-strip-pad">
      <div
        ref={scrollerRef}
        onScroll={sync}
        onPointerDown={onStripPointerDown}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="flex cursor-grab items-start gap-case-screens overflow-x-auto overscroll-x-contain px-strip-pad select-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground data-dragging:cursor-grabbing [&::-webkit-scrollbar]:hidden"
      >
        {screens.map((image) => (
          <picture key={image.src} className="block w-carousel-slide shrink-0">
            {image.webpSrcSet && <source type="image/webp" srcSet={image.webpSrcSet} />}
            {/* Мимо next/image: точный экспорт из макета @2x/@3x, без оптимизатора */}
            <img
              src={image.src}
              srcSet={image.srcSet}
              width={image.width}
              height={image.height}
              alt={image.alt}
              decoding="async"
              draggable={false}
              className="block aspect-case-screen w-full"
            />
          </picture>
        ))}
      </div>

      {/* Свой скроллбар: дублирует нативный скролл ленты, поэтому скрыт от скринридеров.
          before: — невидимая зона нажатия 4 + 2 × 8px поверх трека 4px. */}
      <div
        ref={trackRef}
        aria-hidden="true"
        onPointerDown={onTrackPointerDown}
        className={`relative mx-strip-pad h-strip-track touch-none rounded-indicator bg-scrollbar-track before:absolute before:inset-x-0 before:-inset-y-2 ${
          scrollable ? "" : "invisible"
        }`}
      >
        <div ref={thumbRef} className="absolute inset-y-0 left-0 rounded-indicator bg-scrollbar-thumb" />
      </div>

      <p className="px-strip-pad text-center text-body-medium text-muted">{caption}</p>
    </div>
  );
}
