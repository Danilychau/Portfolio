"use client";

import { useInView } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";

import type { PhoneCarouselCard } from "@/data/types";

/**
 * Геометрия в пикселях исходника экрана (1985×4096). Всё переводится в проценты,
 * поэтому карусель держится за телефон на любой ширине.
 */
const PHONE_W = 1985;
/** Область контента экрана: окно обрезает карусель по краям. */
const WINDOW = { left: 85, top: 1215, width: 1815, height: 1425 };
/** left — общий левый край картинок на экранах кейса («Преимущества подписки», «Если нужна только музыка»). */
const CARD = { left: 182, top: 1221, size: 1413 };
/** Чуть больше отступа карточки от края окна (97): предыдущая карточка на остановке целиком за краем. */
const GAP = 102;
const STEP = CARD.size + GAP;
/**
 * Скругление карточки: 20px из 292 и полтора пикселя запаса. В экспорте
 * из Figma углы залиты белым, запас срезает и светлую кайму сглаживания.
 */
const CARD_RADIUS = `${(21.6 / 292) * 100}%`;
/** Точки из макета: шаг 97 между центрами, ряд по центру экрана. */
const DOT = { top: 2710, size: 39, gap: 58 };
/** Копии первых карточек в конце ленты: целая и видимый край следующей. */
const COPIES = 2;

/** Шаг анимации, с: 2 с пауза и 0.6 с переход. */
const STEP_S = 2.6;

const pct = (value: number, base: number) => `${(value / base) * 100}%`;

/**
 * Карусель поверх статичного экрана в карточке «Решения»: сама листается по одной
 * карточке влево, по кругу (.card-carousel в globals.css, рассчитана на 5 карточек и 2 копии).
 * Точка загорается вместе с началом перехода (.card-carousel-dot): тот же цикл 13 с со сдвигом на шаг.
 * Идёт, только пока видна; при prefers-reduced-motion стоит на первой карточке.
 */
export function PhoneCarousel({ cards, top }: { cards: readonly PhoneCarouselCard[]; top: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const animationPlayState = inView ? "running" : "paused";
  const slides = [...cards, ...cards.slice(0, COPIES)];

  return (
    <div
      className="pointer-events-none absolute inset-x-0 mx-auto w-sbp-phone max-w-full select-none"
      style={{ top }}
    >
      <div
        ref={ref}
        className="overflow-hidden"
        style={{
          // Верх — через margin: его проценты считаются от ширины телефона.
          marginTop: pct(WINDOW.top, PHONE_W),
          marginLeft: pct(WINDOW.left, PHONE_W),
          width: pct(WINDOW.width, PHONE_W),
          aspectRatio: `${WINDOW.width} / ${WINDOW.height}`,
        }}
      >
        <div
          className="card-carousel flex"
          style={{
            marginTop: pct(CARD.top - WINDOW.top, WINDOW.width),
            marginLeft: pct(CARD.left - WINDOW.left, WINDOW.width),
            // Шаг — целые пиксели: копия встаёт ровно туда же, где первая карточка, и стык не виден.
            width: `calc(${slides.length} * round(${pct(STEP, WINDOW.width)}, 1px))`,
            animationPlayState,
          }}
        >
          {slides.map((card, i) => {
            const copy = i >= cards.length;
            return (
              <div
                key={i}
                aria-hidden={copy || undefined}
                className="min-w-0 flex-1"
                style={{ paddingRight: `round(up, ${pct(GAP, STEP * slides.length)}, 1px)` }}
              >
                <Image
                  src={card.src}
                  alt={copy ? "" : card.alt}
                  width={292}
                  height={292}
                  sizes="205px"
                  quality={95}
                  // Не lazy: карточки за краем окна иначе грузились бы уже во время перехода.
                  loading="eager"
                  fetchPriority="low"
                  draggable={false}
                  className="block h-auto w-full"
                  style={{ borderRadius: CARD_RADIUS }}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 flex justify-center"
        // Целые пиксели: на дробных круг рисуется овалом.
        style={{
          marginTop: `round(${pct(DOT.top, PHONE_W)}, 1px)`,
          gap: `round(${pct(DOT.gap, PHONE_W)}, 1px)`,
        }}
      >
        {cards.map((card, i) => (
          <span
            key={card.src}
            className="aspect-square rounded-full bg-phone-dot"
            style={{ width: `round(${pct(DOT.size, PHONE_W)}, 1px)` }}
          >
            <span
              className="card-carousel-dot block size-full rounded-full bg-phone-dot-active"
              style={{
                opacity: i === 0 ? 1 : 0,
                // Отрицательная задержка: точка i начинает цикл так, будто её шаг ещё впереди.
                animationDelay: i === 0 ? "0s" : `${(i - cards.length) * STEP_S}s`,
                animationPlayState,
              }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
