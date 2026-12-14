"use client";

import { animate, motion, useMotionValue, useTransform, type Transition } from "framer-motion";
import { useId, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from "react";

import { clamp, DROP, DROP_TOP, dropShape, mix, useTooltipMotion } from "@/lib/tooltip-motion";
import { isHiddenByIntro } from "@/lib/use-hover-card";

// Ряд кнопок: 32px, шаг 42px (size-8 + gap-intro-links-gap).
const BUTTON = 32;
const STEP = 42;
const BUTTON_RADIUS = 13.333;

// Подсказка над кнопкой или ссылкой.
const GAP = 6;
const HEIGHT = 26;

// При переходе к соседнему элементу передний край капли идёт быстрее заднего.
const LEAD: Transition = { type: "spring", stiffness: 300, damping: 29 };
const TRAIL: Transition = { type: "spring", stiffness: 170, damping: 23 };
// Смена текста: старый гаснет раньше, чем проявится новый.
const TEXT_IN: Transition = { duration: 0.15, delay: 0.08, ease: "easeOut" };
const TEXT_OUT: Transition = { duration: 0.08, ease: "easeOut" };

function roundedRect(x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  const arc = (dx: number, dy: number) => `a${r} ${r} 0 0 1 ${dx} ${dy}`;

  return `M${x + r} ${y}h${width - 2 * r}${arc(r, r)}v${height - 2 * r}${arc(-r, r)}h${2 * r - width}${arc(-r, -r)}v${2 * r - height}${arc(r, -r)}z`;
}

/** Основание под кнопкой, на 1px меньше неё: контур кнопки не меняется. */
const basePath = (x: number) => roundedRect(x + 1, 1, BUTTON - 2, BUTTON - 2, BUTTON_RADIUS - 1);

/** Капля с шейкой. progress: 0 — внутри кнопки, 1 — раскрытая подсказка. centers — середины элементов. */
function dropPath(progress: number, left: number, right: number, centers: number[]) {
  const x = (left + right) / 2;
  // Между кнопками капля идёт поверху, чтобы не показаться в просвете.
  const distance = Math.min(...centers.map((center) => Math.abs(x - center)));
  const away = clamp((distance - 3) / 9);

  const { rise, width, height } = dropShape(progress, right - left, HEIGHT);
  // В начале капля целиком спрятана за кнопкой.
  const bottom = mix(DROP_TOP + DROP, -GAP, Math.max(rise, away));
  const drop = roundedRect(x - width / 2, bottom - height, width, height, HEIGHT / 2);

  const neck = mix(DROP, 0, clamp((progress - 0.2) / 0.65)) * (1 - away);
  if (neck < 0.1) return drop;

  const neckTop = bottom - height / 2;
  return drop + roundedRect(x - neck / 2, neckTop, neck, Math.max(0, DROP_TOP + DROP - neckTop), 0);
}

interface GooeyTooltipProps {
  /** Подписи в порядке элементов. */
  labels: string[];
  /**
   * button — ряд кнопок 32×32, каждая в своём <li>; капля выходит из-за кнопки.
   * link — ссылки [data-tooltip-link] в тексте; капля выходит из-за верхнего края ссылки.
   */
  anchor?: "button" | "link";
  children: ReactNode;
}

/** Подсказка, которая вытекает из кнопки или ссылки каплей и перетекает к соседней. */
export function GooeyTooltip({ labels, anchor = "button", children }: GooeyTooltipProps) {
  const { reduceMotion, progress, fade, visibility, textOpacity, textBlur, ...tooltip } = useTooltipMotion();
  const [active, setActive] = useState(-1);
  const filterId = useId();
  const isLink = anchor === "link";
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const left = useMotionValue(0);
  const right = useMotionValue(0);
  // Верх элемента: у кнопок всегда 0, у ссылок зависит от строки.
  const top = useMotionValue(0);
  const centers = useMotionValue<number[]>([]);

  const x = useTransform([left, right], ([l, r]: number[]) => (l + r) / 2);
  const textY = useTransform(top, (t) => t - GAP - HEIGHT);
  const path = useTransform(() => {
    const drop = dropPath(progress.get(), left.get(), right.get(), centers.get());
    // У ссылок основание одно, едет вместе с каплей и целиком обрезано.
    return isLink ? drop + basePath(x.get() - BUTTON / 2) : drop;
  });

  function getAnchors() {
    return Array.from(containerRef.current?.querySelectorAll<HTMLElement>(isLink ? "[data-tooltip-link]" : "li") ?? []);
  }

  function show(index: number) {
    const label = labelRefs.current[index];
    const anchors = getAnchors();
    if (!label || !containerRef.current || isHiddenByIntro(anchors[index])) return;

    const origin = containerRef.current.getBoundingClientRect();
    const rects = anchors.map((item) => item.getBoundingClientRect());
    centers.set(rects.map((rect) => Math.round(rect.left + rect.width / 2 - origin.left)));
    const center = centers.get()[index];
    const nextTop = Math.round(rects[index].top - origin.top);

    // Чётная ширина: края подсказки попадают в целые пиксели.
    const half = Math.round(label.offsetWidth / 2);
    const nextLeft = center - half;
    const nextRight = center + half;
    const hidden = visibility.get() === "hidden";

    setActive(index);

    // Пока капля спрятана, её можно сразу поставить к другому элементу.
    if (hidden || reduceMotion || progress.get() < 0.1) {
      left.jump(nextLeft);
      right.jump(nextRight);
      top.jump(nextTop);
    } else {
      const toRight = nextLeft + nextRight > left.get() + right.get();
      animate(left, nextLeft, toRight ? TRAIL : LEAD);
      animate(right, nextRight, toRight ? LEAD : TRAIL);
      animate(top, nextTop, LEAD);
    }

    tooltip.show();
  }

  function handlePointerOver(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;

    const target = event.target as Node;
    const index = getAnchors().findIndex((item) => item.contains(target));
    if (index !== -1) show(index);
    // В просвете между кнопками подсказка остаётся на месте, на тексте между ссылками — уходит.
    else if (isLink) tooltip.hide();
  }

  // У ссылок адрес виден и с клавиатуры.
  function handleFocus({ target }: FocusEvent<HTMLDivElement>) {
    if (target.matches(":focus-visible")) show(getAnchors().indexOf(target));
  }

  return (
    <div
      ref={containerRef}
      className="relative isolate"
      onPointerOver={handlePointerOver}
      onPointerLeave={tooltip.hide}
      onFocus={isLink ? handleFocus : undefined}
      onBlur={isLink ? tooltip.hide : undefined}
    >
      <motion.svg
        aria-hidden="true"
        width={isLink ? "100%" : BUTTON}
        height={BUTTON}
        // Кнопка закрывает каплю собой. Ссылка — нет, поэтому всё ниже её верхнего края обрезано.
        className={`pointer-events-none absolute top-0 left-0 overflow-visible ${isLink ? "z-10 [clip-path:inset(-60px_-80px_100%)]" : "-z-10"}`}
        style={{ y: top, visibility, opacity: fade }}
      >
        <defs>
          {/* Область фильтра с запасом, чтобы не обрезать подсказку по краям. */}
          <filter
            id={filterId}
            filterUnits="userSpaceOnUse"
            x={isLink ? "-20%" : -80}
            y={-60}
            width={isLink ? "140%" : labels.length * STEP + 160}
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
        <g filter={`url(#${filterId})`}>
          {!isLink && labels.map((label, index) => <path key={label} d={basePath(index * STEP)} />)}
          <motion.path d={path} />
        </g>
      </motion.svg>

      {children}

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-10 text-caption-medium text-on-dark select-none"
        style={{ x, y: textY, visibility, opacity: textOpacity, filter: textBlur }}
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
