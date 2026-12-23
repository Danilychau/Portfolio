"use client";

import { useCallback, useRef, type ReactNode } from "react";

import { CarouselDots, useCarouselScroll } from "@/components/CarouselDots";
import { carouselLabels } from "@/data/carousel";

/** Слайдов на странице: до sm — два, с sm — три (Figma: 3 телефона в колонке). */
const PER_PAGE_MOBILE = 2;
const PER_PAGE = 3;

/** Размер слайда и зазор с sm (до sm они у всех одинаковые) и пропорции картинки — по ней центрируются кнопки. */
const SIZES = {
  /** Телефоны 175×362 через 13px, три ровно заполняют колонку. */
  phones: { track: "", slide: "sm:w-(--carousel-slide-paged)", aspect: "aspect-case-screen" },
  /** Скриншоты «Исследования» 177.856px через 8px. */
  shots: { track: "sm:gap-research-shot-gap", slide: "sm:w-research-shot-w", aspect: "aspect-research-shot" },
} as const;

/** Сколько пустых слотов добавить, чтобы последняя страница начиналась слева. */
const emptySlots = (count: number, perPage: number) => (perPage - (count % perPage)) % perPage;

/**
 * Карусель кейсов — одна на все страницы: нативный горизонтальный скролл
 * со scroll-snap по страницам, точки и круглые кнопки «Назад» и «Вперёд».
 *
 * До sm на странице два слайда во всю ширину, с sm — три (Figma 7499:3290).
 * Кнопки стоят по краям, по середине высоты картинки; до sm они на 12px
 * выступают за край карусели, чтобы меньше закрывать экран.
 *
 * Одиночный слайд последней страницы стоит слева: справа пустые слоты.
 * Число точек считается по ленте. Страница одна — ни точек, ни кнопок нет;
 * это решает CSS по числу слайдов, чтобы при загрузке ничего не мигало.
 */
export function Carousel({
  label,
  items,
  size = "phones",
}: {
  /** Подпись области карусели для скринридеров. */
  label: string;
  items: readonly ReactNode[];
  size?: keyof typeof SIZES;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const count = items.length;

  /** Шаг ленты — страница: её ширина и зазор до следующей. */
  const getStep = useCallback(() => {
    const track = trackRef.current;
    return track ? track.clientWidth + parseFloat(getComputedStyle(track).columnGap) : 0;
  }, []);

  const { state, onScroll, scrollByStep, scrollToPosition } = useCarouselScroll(
    trackRef,
    getStep,
    Math.ceil(count / PER_PAGE),
  );

  const controls = [
    count > PER_PAGE_MOBILE
      ? "max-sm:flex max-sm:h-indicator-pill"
      : "max-sm:hidden",
    count > PER_PAGE ? "sm:contents" : "sm:hidden",
  ].join(" ");

  return (
    <div className="relative flex w-full flex-col items-center gap-carousel-dots">
      <div
        ref={trackRef}
        onScroll={onScroll}
        role="region"
        aria-roledescription="карусель"
        aria-label={label}
        tabIndex={0}
        className={`flex w-full snap-x snap-mandatory items-start gap-case-screens overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground [&::-webkit-scrollbar]:hidden ${SIZES[size].track}`}
      >
        {items.map((item, index) => (
          <div
            key={index}
            role="group"
            aria-roledescription="слайд"
            aria-label={`${index + 1} из ${count}`}
            // Привязка — только у первого слайда страницы; на мобильном свайп листает по одной странице
            className={`w-(--carousel-slide-mobile) shrink-0 ${SIZES[size].slide} ${
              index % PER_PAGE_MOBILE === 0 ? "max-sm:snap-start max-sm:snap-always" : ""
            } ${index % PER_PAGE === 0 ? "sm:snap-start" : ""}`}
          >
            {item}
          </div>
        ))}
        {Array.from({ length: emptySlots(count, PER_PAGE_MOBILE) }, (_, index) => (
          <div key={`mobile-${index}`} aria-hidden="true" className="w-(--carousel-slide-mobile) shrink-0 sm:hidden" />
        ))}
        {count > PER_PAGE &&
          Array.from({ length: emptySlots(count, PER_PAGE) }, (_, index) => (
            <div key={`desktop-${index}`} aria-hidden="true" className={`shrink-0 max-sm:hidden ${SIZES[size].slide}`} />
          ))}
      </div>

      <div className={controls}>
        <NavButton direction="prev" aspect={SIZES[size].aspect} visible={!state.atStart} onClick={() => scrollByStep(-1)} />
        <NavButton direction="next" aspect={SIZES[size].aspect} visible={!state.atEnd} onClick={() => scrollByStep(1)} />
        {state.positions > 1 && (
          <CarouselDots
            count={state.positions}
            active={state.active}
            onSelect={scrollToPosition}
            itemLabel={carouselLabels.page}
          />
        )}
      </div>
    </div>
  );
}

/**
 * Круглая кнопка 44×44 (Figma 7499:3332): фон control, тень и внутренний блик,
 * шеврон 18×18. «Назад» — зеркальная копия «Вперёд»: слева, шеврон повёрнут.
 * До sm высота картинки зависит от ширины экрана, поэтому кнопка центрируется
 * внутри невидимой рамки размером с картинку; с sm рамки нет (contents).
 * Скрытая кнопка остаётся в вёрстке (opacity 0, без кликов и фокуса) — ничего не прыгает.
 */
function NavButton({
  direction,
  aspect,
  visible,
  onClick,
}: {
  direction: keyof Pick<typeof carouselLabels, "prev" | "next">;
  aspect: string;
  visible: boolean;
  onClick: () => void;
}) {
  return (
    <div
      className={`pointer-events-none absolute top-0 flex w-(--carousel-slide-mobile) items-center sm:contents ${aspect} ${
        direction === "prev" ? "-left-carousel-nav-out justify-start" : "-right-carousel-nav-out justify-end"
      }`}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={carouselLabels[direction]}
        aria-hidden={!visible}
        tabIndex={visible ? 0 : -1}
        className={`flex size-11 items-center justify-center rounded-full bg-control text-on-dark shadow-control transition-[opacity,scale] duration-200 ease-out hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transition-none sm:absolute sm:top-carousel-nav ${
          direction === "prev" ? "sm:left-0" : "sm:right-0"
        } ${visible ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <span
          aria-hidden="true"
          className={`size-[18px] bg-current mask-(--icon-next) mask-size-[100%_100%] mask-no-repeat ${
            direction === "prev" ? "rotate-180" : ""
          }`}
        />
      </button>
    </div>
  );
}
