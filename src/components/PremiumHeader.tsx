import type { CSSProperties, Ref } from "react";

import { premiumScroll } from "@/data/premium-scroll";

const { screen, page, images, header } = premiumScroll;

/** Сдвиг шапки при появлении: 8 pt экрана iOS → пиксели мокапа. */
const SHIFT = (8 * screen.width) / page.width;

/** Прокрутка, pt, с которой hero-кнопка целиком спрятана под шапкой — тогда шапка видна. */
export const premiumHeaderAt = (heroButtonBottom: number) => heroButtonBottom - header.height;

/**
 * Компактная шапка «МТС Premium · Подключить» (Figma 2495:19452) внутри дисплея мокапа.
 * Показывается атрибутом data-visible, движение — .premium-header в globals.css.
 * Родитель задаёт --u — ширину телефона / ширину мокапа.
 */
export function PremiumHeader({
  ref,
  sizes = images.header.sizes,
  showAt,
}: {
  ref?: Ref<HTMLImageElement>;
  sizes?: string;
  /** Порог прокрутки, pt — для ScrollTimeline. */
  showAt?: number;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- заранее уменьшенные файлы, без оптимизатора
    <img
      ref={ref}
      data-show-at={showAt}
      src={images.header.src}
      srcSet={images.header.srcSet}
      sizes={sizes}
      alt=""
      loading="lazy"
      decoding="async"
      className="premium-header absolute top-0 left-0 w-full max-w-none"
      style={{ "--premium-header-shift": `calc(var(--u) * ${-SHIFT})` } as CSSProperties}
    />
  );
}
