"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

import { isWebKit } from "@/lib/webkit";

/** До md подпись переносится сама (max-md:text-pretty). */
const MOBILE_QUERY = "(width < 48rem)";
/** Последняя строка короче этой доли ширины — «висячая», Chrome её дополняет. */
const SHORT_LAST_LINE = 1 / 3;
/** Если первая строка после этого станет короче, Chrome оставляет всё как было. */
const MIN_FIRST_LINE = 0.4;
/** Насколько связка слов может вылезти за край в Safari, px: не больше пробела. */
const MAX_OVERHANG = 8;

/** Ширины строк абзаца, px. */
function lineWidths(element: HTMLElement): number[] {
  const range = document.createRange();
  range.selectNodeContents(element);
  const lines: { top: number; left: number; right: number }[] = [];
  for (const rect of range.getClientRects()) {
    if (rect.width === 0) continue;
    const line = lines.at(-1);
    if (line && Math.abs(line.top - rect.top) < rect.height / 2) {
      line.left = Math.min(line.left, rect.left);
      line.right = Math.max(line.right, rect.right);
    } else {
      lines.push({ top: rect.top, left: rect.left, right: rect.right });
    }
  }
  return lines.map(({ left, right }) => right - left);
}

/**
 * Переносы text-wrap: pretty по правилу Chrome: обычный перенос, а если последняя
 * строка висячая — на неё спускается ещё одна связка слов. Строки сужаем отступом справа.
 */
function wrapLikeChrome(element: HTMLElement) {
  element.style.textWrap = "";
  element.style.paddingRight = "";
  if (!window.matchMedia(MOBILE_QUERY).matches) return;

  element.style.textWrap = "wrap";
  const width = element.clientWidth;
  let padding = 0;
  let lines = lineWidths(element);
  const setPadding = (value: number) => {
    padding = value;
    element.style.paddingRight = `${value}px`;
    lines = lineWidths(element);
  };

  // Safari 26 выпускает связку с nowrap за край на ширину пробела, вместо того чтобы перенести.
  while (Math.max(...lines) > width + 0.05 && padding < MAX_OVERHANG) setPadding(padding + 1);

  const start = padding;
  const count = lines.length;
  const lastLine = lines.at(-1) ?? 0;
  if (count < 2 || lastLine >= width * SHORT_LAST_LINE) return;

  while (padding < width / 2) {
    // Отступ чуть больше, чем нужно, чтобы самая длинная строка перенеслась.
    setPadding(Math.max(padding + 1, width - Math.max(...lines) + 1));
    if (lines.length !== count || lines[0] < width * MIN_FIRST_LINE) break;
    if ((lines.at(-1) ?? 0) > lastLine + 1) return;
  }
  setPadding(start);
}

/**
 * Абзац подписи. В Chrome это просто <p>. В Safari text-wrap: pretty работает по
 * другому алгоритму (а до Safari 26 его нет), и строки рвались в других местах —
 * там переносы считает wrapLikeChrome.
 */
export function CaptionText({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || !isWebKit()) return;
    const update = () => wrapLikeChrome(element);
    update();
    document.fonts.ready.then(update);
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <p ref={ref} className={className}>
      {children}
    </p>
  );
}
