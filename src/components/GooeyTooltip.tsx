"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Transition,
} from "framer-motion";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";

// Ряд кнопок: 32px, шаг 42px (size-8 + gap-intro-links-gap).
const BUTTON = 32;
const STEP = 42;
const BUTTON_RADIUS = 13.333;

// Подсказка над кнопкой.
const GAP = 6;
const HEIGHT = 26;

// Капля, из которой вырастает подсказка. В начале целиком спрятана за кнопкой.
const DROP = 14;
const DROP_TOP = 5;

const OPEN: Transition = { type: "spring", stiffness: 130, damping: 18 };
const CLOSE: Transition = { type: "spring", stiffness: 170, damping: 26 };
// При переходе к соседней кнопке передний край капли идёт быстрее заднего.
const LEAD: Transition = { type: "spring", stiffness: 300, damping: 29 };
const TRAIL: Transition = { type: "spring", stiffness: 170, damping: 23 };
const FADE: Transition = { duration: 0.15, ease: "easeOut" };
// Смена текста: старый гаснет раньше, чем проявится новый.
const TEXT_IN: Transition = { duration: 0.15, delay: 0.08, ease: "easeOut" };
const TEXT_OUT: Transition = { duration: 0.08, ease: "easeOut" };

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const center = (index: number) => index * STEP + BUTTON / 2;

function roundedRect(x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  const arc = (dx: number, dy: number) => `a${r} ${r} 0 0 1 ${dx} ${dy}`;

  return `M${x + r} ${y}h${width - 2 * r}${arc(r, r)}v${height - 2 * r}${arc(-r, r)}h${2 * r - width}${arc(-r, -r)}v${2 * r - height}${arc(r, -r)}z`;
}

/** Капля с шейкой. progress: 0 — внутри кнопки, 1 — раскрытая подсказка. */
function dropPath(progress: number, left: number, right: number) {
  const x = (left + right) / 2;
  // Между кнопками капля идёт поверху, чтобы не показаться в просвете.
  const nearest = center(Math.max(0, Math.round((x - BUTTON / 2) / STEP)));
  const away = clamp((Math.abs(x - nearest) - 3) / 9);

  const rise = Math.max(Math.sin((clamp(progress / 0.75) * Math.PI) / 2), away);
  const spread = Math.max(0, (progress - 0.3) / 0.7) ** 1.4;

  const width = mix(DROP, right - left, spread);
  const height = mix(DROP, HEIGHT, clamp(spread * 1.3));
  const bottom = mix(DROP_TOP + DROP, -GAP, rise);
  const drop = roundedRect(x - width / 2, bottom - height, width, height, HEIGHT / 2);

  const neck = mix(DROP, 0, clamp((progress - 0.2) / 0.65)) * (1 - away);
  if (neck < 0.1) return drop;

  const neckTop = bottom - height / 2;
  return drop + roundedRect(x - neck / 2, neckTop, neck, Math.max(0, DROP_TOP + DROP - neckTop), 0);
}

interface GooeyTooltipProps {
  /** Подписи в порядке кнопок. */
  labels: string[];
  /** Список кнопок: каждая — в своём <li>. */
  children: ReactNode;
}

/** Подсказка, которая вытекает из кнопки каплей и перетекает к соседней. */
export function GooeyTooltip({ labels, children }: GooeyTooltipProps) {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(-1);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const progress = useMotionValue(0);
  const left = useMotionValue(0);
  const right = useMotionValue(0);
  // Только для prefers-reduced-motion: подсказка проявляется целиком.
  const fade = useMotionValue(1);

  const path = useTransform([progress, left, right], ([p, l, r]: number[]) => dropPath(p, l, r));
  const visibility = useTransform([progress, fade], ([p, f]: number[]) =>
    p > 0.002 && f > 0 ? "visible" : "hidden",
  );
  const x = useTransform([left, right], ([l, r]: number[]) => (l + r) / 2);
  const textShown = useTransform(progress, [0.72, 0.97], [0, 1]);
  const textOpacity = useTransform([textShown, fade], ([t, f]: number[]) => t * f);
  const textBlur = useTransform(textShown, (t) => (t < 1 ? `blur(${4 * (1 - t)}px)` : "none"));

  function show(index: number) {
    const label = labelRefs.current[index];
    if (!label) return;

    // Чётная ширина: края подсказки попадают в целые пиксели.
    const half = Math.round(label.offsetWidth / 2);
    const nextLeft = center(index) - half;
    const nextRight = center(index) + half;
    const hidden = visibility.get() === "hidden";

    setActive(index);

    // Пока капля спрятана за кнопкой, её можно сразу поставить за другую.
    if (hidden || reduceMotion || progress.get() < 0.1) {
      left.jump(nextLeft);
      right.jump(nextRight);
    } else {
      const toRight = nextLeft + nextRight > left.get() + right.get();
      animate(left, nextLeft, toRight ? TRAIL : LEAD);
      animate(right, nextRight, toRight ? LEAD : TRAIL);
    }

    if (reduceMotion) {
      if (hidden) fade.jump(0);
      progress.jump(1);
      animate(fade, 1, FADE);
    } else {
      fade.jump(1);
      animate(progress, 1, OPEN);
    }
  }

  function handlePointerOver(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;

    const target = event.target as Node;
    const items = Array.from(event.currentTarget.querySelectorAll("li"));
    const index = items.findIndex((item) => item.contains(target));
    // В просвете между кнопками подсказка остаётся на месте.
    if (index !== -1) show(index);
  }

  function hide() {
    if (reduceMotion) animate(fade, 0, FADE);
    else animate(progress, 0, CLOSE);
  }

  return (
    <div className="relative isolate" onPointerOver={handlePointerOver} onPointerLeave={hide}>
      <motion.svg
        aria-hidden="true"
        width={BUTTON}
        height={BUTTON}
        className="pointer-events-none absolute top-0 left-0 -z-10 overflow-visible"
        style={{ visibility, opacity: fade }}
      >
        <defs>
          {/* Область фильтра с запасом, чтобы не обрезать подсказку по краям. */}
          <filter
            id="gooey-tooltip"
            filterUnits="userSpaceOnUse"
            x={-80}
            y={-60}
            width={labels.length * STEP + 160}
            height={BUTTON + 80}
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceAlpha" stdDeviation={2.5} result="blur" />
            {/* Контур формы и тот же контур на 1px внутрь: между ними — обводка. */}
            <feColorMatrix in="blur" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 12 -5.5" result="outer" />
            <feColorMatrix in="blur" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 12 -7.36" result="inner" />
            <feFlood style={{ floodColor: "var(--tooltip-edge)" }} />
            <feComposite in2="outer" operator="in" result="edge" />
            <feFlood style={{ floodColor: "var(--tooltip)" }} />
            <feComposite in2="inner" operator="in" result="fill" />
            <feMerge>
              <feMergeNode in="edge" />
              <feMergeNode in="fill" />
            </feMerge>
          </filter>
        </defs>
        <g filter="url(#gooey-tooltip)">
          {/* Основания под кнопками, на 1px меньше: контур кнопок не меняется. */}
          {labels.map((label, index) => (
            <rect
              key={label}
              x={index * STEP + 1}
              y={1}
              width={BUTTON - 2}
              height={BUTTON - 2}
              rx={BUTTON_RADIUS - 1}
            />
          ))}
          <motion.path d={path} />
        </g>
      </motion.svg>

      {children}

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 text-caption-medium text-on-dark select-none"
        style={{ x, y: -(GAP + HEIGHT), visibility, opacity: textOpacity, filter: textBlur }}
      >
        {labels.map((label, index) => (
          <motion.span
            key={label}
            ref={(element) => {
              labelRefs.current[index] = element;
            }}
            className="absolute top-0 left-0 -translate-x-1/2 px-2.5 py-[5px] whitespace-nowrap"
            initial={false}
            animate={{ opacity: index === active ? 1 : 0 }}
            transition={index === active ? TEXT_IN : TEXT_OUT}
          >
            {label}
          </motion.span>
        ))}
      </motion.div>
    </div>
  );
}
