"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";

import { buildGrowthWave, WAVE_BOTTOM_OFFSET, WAVE_INLINE_PADDING, type GrowthWave as Wave } from "@/lib/growth-wave";

/** Стопы градиента обводки (цвета — токены --wave-* в globals.css). */
const STOPS = [
  { offset: 0, color: "var(--wave-start)", opacity: 0 },
  { offset: 0.35, color: "var(--wave-light)", opacity: 1 },
  { offset: 0.55, color: "var(--wave-white)", opacity: 1 },
  { offset: 0.85, color: "var(--wave-accent)", opacity: 1 },
  { offset: 1, color: "var(--wave-accent-end)", opacity: 1 },
] as const;

/**
 * Волна роста внизу тёмной карточки. Ширина карточки меряется
 * ResizeObserver'ом, путь строится заново под неё (src/lib/growth-wave.ts):
 * число периодов, амплитуда и толщины — там.
 *
 * Три слоя с одним путём: Glow (широкий, сильный blur), Soft (средний),
 * Core (чёткое ядро без фильтров). SVG нарисован в реальных пикселях
 * контейнера — viewBox не масштабируется, обводка остаётся в px.
 * До первого замера (SSR) волна не рисуется — карточка фиксированной высоты,
 * вёрстка не прыгает.
 */
export function GrowthWave() {
  const ref = useRef<HTMLDivElement>(null);
  const [wave, setWave] = useState<Wave | null>(null);
  const id = useId();

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    let lastWidth = -1;
    const update = (width: number) => {
      const rounded = Math.round(width);
      if (rounded === lastWidth) return;
      lastWidth = rounded;
      setWave(buildGrowthWave(rounded));
    };
    update(element.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => update(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const gradientId = `${id}-stroke`;
  const glowId = `${id}-glow`;
  const softId = `${id}-soft`;

  return (
    // Меряем всю ширину карточки; SVG стоит в полях 20px и прижат к низу (24px, как в макете).
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-x-0" style={{ bottom: WAVE_BOTTOM_OFFSET }}>
      {wave && (
        <svg
          width={wave.width}
          height={wave.height}
          viewBox={`0 0 ${wave.width} ${wave.height}`}
          className="block overflow-visible"
          style={{ marginInline: WAVE_INLINE_PADDING }}
          shapeRendering="geometricPrecision"
          fill="none"
        >
          <defs>
            <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={wave.width} y2={0}>
              {STOPS.map(({ offset, color, opacity }) => (
                <stop key={offset} offset={offset} style={{ stopColor: color, stopOpacity: opacity }} />
              ))}
            </linearGradient>
            {/* Область фильтра с запасом под размытие; за краем карточки его обрезает overflow-hidden */}
            <filter id={glowId} filterUnits="userSpaceOnUse" x={-60} y={-60} width={wave.width + 120} height={wave.height + 120}>
              <feGaussianBlur stdDeviation={wave.glow.blur / 2} />
            </filter>
            <filter id={softId} filterUnits="userSpaceOnUse" x={-20} y={-20} width={wave.width + 40} height={wave.height + 40}>
              <feGaussianBlur stdDeviation={wave.soft.blur / 2} />
            </filter>
          </defs>

          <path
            d={wave.path}
            stroke={`url(#${gradientId})`}
            strokeWidth={wave.glow.width}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={wave.glow.opacity}
            filter={`url(#${glowId})`}
          />
          <path
            d={wave.path}
            stroke={`url(#${gradientId})`}
            strokeWidth={wave.soft.width}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={wave.soft.opacity}
            filter={`url(#${softId})`}
          />
          <path
            d={wave.path}
            stroke={`url(#${gradientId})`}
            strokeWidth={wave.core}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
    </div>
  );
}
