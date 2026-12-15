"use client";

import { useInView } from "framer-motion";
import { useRef } from "react";

import type { CardGalleryContent } from "@/data/types";

/** Шаг анимации, с: 1.8 с пауза и 0.6 с свайп. Тот же ритм в card-gallery (globals.css). */
const STEP_S = 2.4;

const pct = (value: number, base: number) => `${(value / base) * 100}%`;
/** Целые пиксели: фото не мылится, а копия первого встаёт ровно на его место — стык цикла не виден. */
const whole = (value: number, base: number) => `round(${pct(value, base)}, 1px)`;

/**
 * Галерея фото внутри карточки товара поверх статичного экрана (Figma 7634:4406): сама листается
 * справа налево по кругу (.card-gallery в globals.css, рассчитана на 3 фото и копию первого).
 * Едут только фото: сердечко, точки и цвета товара стоят на месте. Фон окна закрывает фото на картинке.
 * Родитель — блок размером с телефон. Идёт, только пока видна; при prefers-reduced-motion — первое фото.
 */
export function CardGallery({ gallery }: { gallery: CardGalleryContent }) {
  const { photos, sizes, controls, screen, window: box, dots } = gallery;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const animationPlayState = inView ? "running" : "paused";
  const slides = [...photos, photos[0]];

  return (
    <div
      ref={ref}
      aria-hidden="true"
      // isolate: Safari обрезает едущие слои по скруглению только в своём контексте
      className="pointer-events-none absolute isolate overflow-hidden bg-kant-card select-none"
      style={{
        left: whole(box.left, screen.width),
        top: whole(box.top, screen.height),
        width: whole(box.width, screen.width),
        height: whole(box.height, screen.height),
        borderRadius: `${pct(box.radius, box.width)} / ${pct(box.radius, box.height)}`,
      }}
    >
      <div
        className="card-gallery flex h-full"
        style={{ width: `${slides.length * 100}%`, animationPlayState }}
      >
        {slides.map((photo, i) => (
          <div key={i} className="min-w-0 flex-1">
            {/* eslint-disable-next-line @next/next/no-img-element -- заранее уменьшенные файлы, без оптимизатора */}
            <img
              src={photo.src}
              srcSet={photo.srcSet}
              sizes={sizes}
              alt=""
              // Не lazy: фото за краем окна иначе грузились бы уже во время свайпа.
              loading="eager"
              fetchPriority="low"
              decoding="async"
              draggable={false}
              className="block size-full max-w-none"
            />
          </div>
        ))}
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element -- вектор из Figma, без оптимизатора */}
      <img src={controls} alt="" draggable={false} className="absolute inset-0 size-full max-w-none" />

      {/* SVG, а не блоки: блоки браузер ставит по целым пикселям, и точки шли бы с разным шагом. */}
      <svg viewBox={`0 0 ${box.width} ${box.height}`} preserveAspectRatio="none" className="absolute inset-0 size-full">
        {photos.map((photo, i) => {
          const rect = {
            x: dots.left + dots.step * i,
            y: dots.top,
            width: dots.width,
            height: dots.height,
            rx: dots.height / 2,
          };
          return (
            <g key={photo.src}>
              <rect {...rect} className="fill-kant-dot" />
              <rect
                {...rect}
                className="card-gallery-dot fill-kant-dot-active"
                style={{
                  opacity: i === 0 ? 1 : 0,
                  // Отрицательная задержка: точка i начинает цикл так, будто её шаг ещё впереди.
                  animationDelay: i === 0 ? "0s" : `${(i - photos.length) * STEP_S}s`,
                  animationPlayState,
                }}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
