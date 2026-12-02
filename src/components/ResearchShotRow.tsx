"use client";

import { useCallback, useRef } from "react";

import { CarouselDots, useCarouselScroll } from "@/components/CarouselDots";
import type { CaseBenchmarkInsight } from "@/data/types";

/**
 * Ряд скриншотов инсайта (Figma 7530:4776, 7530:4786): карточки
 * 177.856×165.839 через 8px (три ровно заполняют колонку 550). На светлой
 * подложке с полем 4.8px и скруглением 28.8px, сам кадр скруглён на 24px.
 *
 * Уже колонки ряд листается горизонтально со scroll-snap по карточкам,
 * скроллбар скрыт. Чтобы было видно, что карточек больше, до sm под рядом
 * точки карусели — как в «Проблеме» idpay (CarouselDots): по точке на
 * карточку, через 24px от ряда. На sm+ мобильный пагинатор не нужен. Если ряд
 * помещается целиком, точек нет.
 */
export function ResearchShotRow({ label, shots }: Pick<CaseBenchmarkInsight, "label" | "shots">) {
  const trackRef = useRef<HTMLDivElement>(null);

  /** Шаг — карточка + gap: расстояние между началами соседних карточек. */
  const getStep = useCallback(() => {
    const items = trackRef.current?.querySelectorAll<HTMLElement>("li");
    if (!items || items.length < 2) return 0;
    return items[1].offsetLeft - items[0].offsetLeft;
  }, []);

  const { state, onScroll, scrollToPosition } = useCarouselScroll(trackRef, getStep, {
    count: shots.length,
    initialScrollable: true,
  });

  return (
    <div className="flex flex-col items-center">
      <div
        ref={trackRef}
        onScroll={onScroll}
        role="region"
        aria-roledescription="карусель"
        aria-label={label}
        tabIndex={0}
        className="w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground [&::-webkit-scrollbar]:hidden"
      >
        <ul className="flex gap-research-shot-gap">
          {shots.map((shot) => (
            <li
              key={shot.src}
              className="h-research-shot-h w-research-shot-w shrink-0 snap-start rounded-research-shot bg-card p-research-shot-pad"
            >
              <picture>
                {/* srcSet с описателями ширины (337w, 589w). Кадр ~168px, но sizes — 337px:
                    двойной запас по плотности, на ретине и при увеличении страницы
                    берётся полный кадр, мелкий текст на скриншотах остаётся чётким */}
                {shot.webpSrcSet && <source type="image/webp" srcSet={shot.webpSrcSet} sizes="337px" />}
                {/* Мимо next/image: точный кадр из макета, без оптимизатора */}
                <img
                  src={shot.src}
                  srcSet={shot.srcSet}
                  sizes="337px"
                  width={shot.width}
                  height={shot.height}
                  alt={shot.alt}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="block size-full rounded-research-shot-inner"
                />
              </picture>
            </li>
          ))}
        </ul>
      </div>

      {state.scrollable && (
        <CarouselDots
          count={state.positions}
          active={state.active}
          onSelect={scrollToPosition}
          itemLabel={(index, count) => `Скриншот ${index + 1} из ${count}`}
          className="mt-carousel-dots sm:hidden"
        />
      )}
    </div>
  );
}
