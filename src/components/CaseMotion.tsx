"use client";

import "lenis/dist/lenis.css";

import { useEffect, useLayoutEffect, useRef } from "react";

import { runCaseReveal } from "@/lib/case-reveal";
import { startInertiaScroll } from "@/lib/smooth-scroll";

/**
 * Движение на странице кейса: появление рядов [data-reveal] и инерционный скролл.
 * Стоит рядом с разделами, внутри их <Suspense>: эффект стартует, когда они уже на странице.
 * При уходе с кейса Next прячет страницу, а не удаляет, и эффект снимается: на главной его нет.
 */
export function CaseMotion() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current?.closest('[data-slot="case-page"]');
    if (!root) return;
    return runCaseReveal(root);
  }, []);

  // Layout: остановиться нужно до того, как главная вернёт свою позицию скролла, иначе инерция её собьёт.
  useLayoutEffect(() => startInertiaScroll(), []);

  return <span ref={ref} hidden />;
}
