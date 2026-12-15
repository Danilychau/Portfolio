"use client";

import { useInView } from "framer-motion";
import { useRef, type CSSProperties } from "react";

import type { ChipsScrollContent } from "@/data/types";

const pct = (value: number, base: number) => `${(value / base) * 100}%`;

/**
 * Строка чипсов под картинкой телефона (Figma 7635:4480): сама скроллится до конца списка и обратно
 * (.chips-scroll в globals.css). Видна через прозрачное окно в картинке; рамка телефона лежит сверху и закрывает края строки.
 * Родитель — блок размером с телефон. Идёт, только пока видна; при prefers-reduced-motion — начало списка.
 */
export function ChipsScroll({ chips }: { chips: ChipsScrollContent }) {
  const { strip, screen, window: box, inset } = chips;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  /** px картинки телефона → px на странице; целые, чтобы в паузах чипсы не мылились. */
  const u = (value: number) => `round(${value} * 100cqw / ${box.width}, 1px)`;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute @container overflow-clip bg-white select-none"
      style={{
        left: pct(box.left, screen.width),
        top: pct(box.top, screen.height),
        width: pct(box.width, screen.width),
        height: pct(box.height, screen.height),
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- заранее уменьшенные файлы, без оптимизатора */}
      <img
        src={strip.src}
        srcSet={strip.srcSet}
        sizes={strip.sizes}
        alt=""
        decoding="async"
        draggable={false}
        className="chips-scroll absolute max-w-none"
        style={
          {
            left: u(inset),
            top: u((box.height - strip.height) / 2),
            width: u(strip.width),
            height: u(strip.height),
            // До конца списка: последний чипс встаёт с тем же отступом, что и первый
            "--chips-travel": `round(100cqw - ${u(strip.width)} - 2 * ${u(inset)}, 1px)`,
            animationPlayState: inView ? "running" : "paused",
          } as CSSProperties
        }
      />
    </div>
  );
}
