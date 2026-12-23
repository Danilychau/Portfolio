"use client";

import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef, type CSSProperties } from "react";

import { phoneScroll } from "@/data/phone-scroll";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const { mockup, screen, page, startOffset, images, spring } = phoneScroll;

/** Длина в пикселях мокапа → CSS: --u = ширина телефона / ширина мокапа. */
const u = (px: number) => `calc(var(--u) * ${px})`;
/** Сдвиг экрана на `y` pt — в процентах его собственной высоты: не зависит от ширины карточки и не требует замеров. */
const shift = (y: number) => `${((y / page.height) * 100).toFixed(4)}%`;
/** Начало: экран как в мокапе. Конец: низ экрана (пагинация) у верхней границы панели Safari. */
const FROM = shift(startOffset);
const TO = shift(page.windowBottom - page.height);

/** Дисплей в мокапе: скругление экрана; clip-path дублирует border-radius для Safari. */
const screenBox: CSSProperties = {
  left: u(screen.inset),
  top: u(screen.inset),
  width: u(screen.width),
  height: u(screen.height),
  borderRadius: u(screen.radius),
  clipPath: `inset(0 round ${u(screen.radius)})`,
};

/**
 * Первый телефон кейса «Кант»: листинг прокручивается вместе со страницей (scrub).
 * Прогресс 0 — телефон целиком показался снизу и вышел из-под блюра, 1 — его верх
 * дошёл до верха окна: так и шапка, и пагинация видны, пока телефон целиком на экране. Пружина сглаживает
 * колесо и тачпад без перелёта; двигается только transform. Слои: длинный экран →
 * мокап из Figma с вырезанным окном (корпус, 9:41, панель Safari). При
 * prefers-reduced-motion стоит первый кадр — как мокап в Figma 2508:33865.
 */
export function PhoneScroll({ alt }: { alt: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  // useScroll сам слушает scroll пассивно и пересчитывает размеры на resize.
  // Старт — низ телефона на 85% высоты окна: выше блюра у нижнего края (7rem, ProgressiveBlur).
  const { scrollYProgress } = useScroll({ target: rootRef, offset: ["end 85%", "start start"] });
  const progress = useSpring(scrollYProgress, spring);
  const y = useTransform(progress, [0, 1], [FROM, TO]);

  return (
    <div ref={rootRef} role="img" aria-label={alt} className="@container absolute inset-0 flex items-center select-none">
      <div
        aria-hidden
        className="relative w-full"
        style={{ "--u": `calc(100cqw / ${mockup.width})`, aspectRatio: `${mockup.width} / ${mockup.height}` } as CSSProperties}
      >
        <div className="absolute isolate overflow-hidden" style={screenBox}>
          <motion.img
            src={images.content.src}
            srcSet={images.content.srcSet}
            sizes={images.content.sizes}
            width={images.content.width}
            height={images.content.height}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute top-0 left-0 h-auto w-full max-w-none will-change-transform"
            style={{ y: reduceMotion ? FROM : y }}
          />
        </div>

        {/* Мокап из Figma с вырезанным окном — верхний слой: корпус, статус-бар 9:41, панель Safari. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- заранее уменьшенные файлы, без оптимизатора */}
        <img
          src={images.frame.src}
          srcSet={images.frame.srcSet}
          sizes={images.frame.sizes}
          width={mockup.width}
          height={mockup.height}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full"
        />
      </div>
    </div>
  );
}
