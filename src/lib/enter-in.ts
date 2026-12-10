import type { CSSProperties } from "react";

/** Шаг индекса между блоками: пауза между ними должна быть заметной. */
const STEP = 2;

/** Индекс первой секции после шапки (у шапки — 0). */
const FIRST_SECTION = 3;

/**
 * Пропсы блока, который проявляется при загрузке страницы (анимация [data-in] в globals.css).
 * index — место в очереди: 0 у шапки, дальше sectionIndex().
 */
export function enterIn(index: number): { "data-in": true; style: CSSProperties } {
  return { "data-in": true, style: { "--i": index } as CSSProperties };
}

/** Индекс n-й секции после шапки (с нуля): 3, 5, 7, 9… */
export function sectionIndex(n: number): number {
  return FIRST_SECTION + n * STEP;
}
