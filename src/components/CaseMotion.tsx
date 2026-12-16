"use client";

import "lenis/dist/lenis.css";

import { useEffect, useRef } from "react";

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
    const stopReveal = runCaseReveal(root);
    const stopScroll = startInertiaScroll();
    return () => {
      stopReveal();
      stopScroll();
    };
  }, []);

  return <span ref={ref} hidden />;
}
