import { animate, useMotionValue, useTransform, type Transition } from "framer-motion";
import { useCallback } from "react";

import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * Анимация подсказок GooeyTooltip: у кнопок CV, Telegram, LinkedIn
 * и у ссылок в описании. Капля поднимается, раскрывается
 * в подсказку, и в конце из размытия проявляется содержимое.
 */

/** Капля, из которой вырастает подсказка, и её начальный отступ от верха кнопки или слова. */
export const DROP = 14;
export const DROP_TOP = 5;

const OPEN: Transition = { type: "spring", stiffness: 130, damping: 18 };
const CLOSE: Transition = { type: "spring", stiffness: 170, damping: 26 };
const FADE: Transition = { duration: 0.15, ease: "easeOut" };

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;

/** Форма капли. progress: 0 — спрятана, 1 — раскрытая подсказка width × height. */
export function dropShape(progress: number, width: number, height: number) {
  const spread = Math.max(0, (progress - 0.3) / 0.7) ** 1.4;

  return {
    /** Подъём: 0 — внизу, 1 — на своём месте. */
    rise: Math.sin((clamp(progress / 0.75) * Math.PI) / 2),
    /** Раскрытие по ширине; на пружине чуть больше 1. */
    spread,
    width: mix(DROP, width, spread),
    height: mix(DROP, height, clamp(spread * 1.3)),
  };
}

/** Появление и исчезновение подсказки. При prefers-reduced-motion — только прозрачность. */
export function useTooltipMotion() {
  const reduceMotion = useReducedMotion();
  const progress = useMotionValue(0);
  // Только для prefers-reduced-motion: подсказка проявляется целиком.
  const fade = useMotionValue(1);

  const visibility = useTransform([progress, fade], ([p, f]: number[]) =>
    p > 0.002 && f > 0 ? "visible" : "hidden",
  );
  const textShown = useTransform(progress, [0.72, 0.97], [0, 1]);
  const textOpacity = useTransform([textShown, fade], ([t, f]: number[]) => t * f);
  const textBlur = useTransform(textShown, (t) => (t < 1 ? `blur(${4 * (1 - t)}px)` : "none"));

  const show = useCallback(() => {
    if (reduceMotion) {
      if (visibility.get() === "hidden") fade.jump(0);
      progress.jump(1);
      animate(fade, 1, FADE);
    } else {
      fade.jump(1);
      animate(progress, 1, OPEN);
    }
  }, [reduceMotion, progress, fade, visibility]);

  const hide = useCallback(() => {
    if (reduceMotion) animate(fade, 0, FADE);
    else animate(progress, 0, CLOSE);
  }, [reduceMotion, progress, fade]);

  return { reduceMotion, progress, fade, visibility, textOpacity, textBlur, show, hide };
}
