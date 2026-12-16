"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";

/** Левый верхний угол плашки — на 14px правее и ниже курсора. */
const OFFSET = 14;

export interface CursorLabelProps {
  /** Текст плашки, например «Скоро». */
  label: string;
  /** Зона ховера. */
  children: ReactNode;
}

/**
 * Плашка с текстом, которая следует за курсором над children.
 * Координаты пишутся в CSS-переменные напрямую, без ререндера.
 * Стили и анимация — .cursor-label в globals.css; на тач-устройствах плашки нет.
 */
export function CursorLabel({ label, children }: CursorLabelProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  /** Последнее положение курсора в окне; null — курсор вне зоны. */
  const pointerRef = useRef<{ x: number; y: number } | null>(null);

  const hide = () => {
    pointerRef.current = null;
    labelRef.current?.removeAttribute("data-visible");
  };

  const place = (x: number, y: number) => {
    const area = areaRef.current?.getBoundingClientRect();
    const element = labelRef.current;
    if (!area || !element) return;

    pointerRef.current = { x, y };
    // У правого края окна плашка упирается в него, иначе обрезалась бы (overflow-x: clip у html).
    const left = Math.min(x + OFFSET, document.documentElement.clientWidth - element.offsetWidth);
    element.style.setProperty("--cursor-x", `${left - area.left}px`);
    element.style.setProperty("--cursor-y", `${y + OFFSET - area.top}px`);
    element.setAttribute("data-visible", "");
  };

  // При скролле курсор стоит, а зона едет: pointermove не приходит, пересчитываем сами.
  useEffect(() => {
    const onScroll = () => {
      const pointer = pointerRef.current;
      const area = areaRef.current?.getBoundingClientRect();
      if (!pointer || !area) return;
      if (pointer.y < area.top || pointer.y >= area.bottom) hide();
      else place(pointer.x, pointer.y);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== "touch") place(event.clientX, event.clientY);
  };

  return (
    <div ref={areaRef} className="relative" onPointerEnter={onPointer} onPointerMove={onPointer} onPointerLeave={hide}>
      {children}
      <span ref={labelRef} aria-hidden="true" className="cursor-label">
        {label}
      </span>
    </div>
  );
}
