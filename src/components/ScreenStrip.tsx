"use client";

import { useRef, type PointerEvent as ReactPointerEvent } from "react";

import type { CaseScreenStrip } from "@/data/types";

/**
 * Лента экранов (Figma 7525:4675): три телефона 175×362 через 13px во всю
 * колонку, через 16px под ними подпись «До» по центру. Подложки, полей
 * и скроллбара в макете нет.
 *
 * С sm экран — (100% − 2 × 13px) / 3: три телефона ровно заполняют колонку
 * (в макете 3 × 175 + 2 × 13 = 551 при колонке 550, как у idpay).
 * Ниже sm мобильного макета нет — экраны остаются 175px и листаются
 * нативным горизонтальным скроллом (тач, трекпад), нативный скроллбар скрыт;
 * мышью ленту можно тянуть.
 */
export function ScreenStrip({ label, screens, caption }: CaseScreenStrip) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  /** Мышь тянет ленту: лента идёт за курсором. Тач и трекпад — нативные. */
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const scroller = scrollerRef.current;
    if (!scroller || event.pointerType !== "mouse" || event.button !== 0) return;
    if (scroller.scrollWidth <= scroller.clientWidth) return;
    event.preventDefault();
    const startX = event.clientX;
    const start = scroller.scrollLeft;
    scroller.setPointerCapture(event.pointerId);
    scroller.dataset.dragging = "";
    const move = (e: PointerEvent) => {
      scroller.scrollLeft = start - (e.clientX - startX);
    };
    const end = () => {
      scroller.removeEventListener("pointermove", move);
      scroller.removeEventListener("pointerup", end);
      scroller.removeEventListener("pointercancel", end);
      delete scroller.dataset.dragging;
    };
    scroller.addEventListener("pointermove", move);
    scroller.addEventListener("pointerup", end);
    scroller.addEventListener("pointercancel", end);
  };

  return (
    <div className="flex flex-col items-center gap-strip-gap">
      <div
        ref={scrollerRef}
        onPointerDown={onPointerDown}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="flex w-full items-start gap-case-screens overflow-x-auto overscroll-x-contain select-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground max-sm:cursor-grab max-sm:data-dragging:cursor-grabbing [&::-webkit-scrollbar]:hidden"
      >
        {screens.map((image) => (
          <picture key={image.src} className="block w-carousel-slide shrink-0 sm:w-(--carousel-slide-paged)">
            {/* srcSet с описателями ширины (350w … 1985w). Экран ~175px, но sizes — 350px:
                файл с двойным запасом по плотности (на ретине @4x, на 3x-экранах и при
                увеличении страницы — 4K), мелкий текст на экранах остаётся чётким */}
            {image.webpSrcSet && <source type="image/webp" srcSet={image.webpSrcSet} sizes="350px" />}
            {/* Мимо next/image: точный экспорт из макета, без оптимизатора */}
            <img
              src={image.src}
              srcSet={image.srcSet}
              sizes="350px"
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

      <p className="w-full text-center text-body-medium text-muted">{caption}</p>
    </div>
  );
}
