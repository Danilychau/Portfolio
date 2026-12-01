"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";

import type { CaseSolutionShot } from "@/data/types";

/**
 * Карточка 550×488 блока «Решение» (Figma 7499:3253): фон surface,
 * скругление 28px, обрезка. Телефон 287px — по центру, на top от верха.
 * Подпись (Figma 7499:3280) — через 16px под карточкой, muted, по центру.
 * Карточка плавно проявляется, когда доходит до экрана, — экраны этапа
 * показываются по очереди по мере прокрутки. При reduced motion — без анимации.
 */
export function SolutionShot({ shot, caption }: { shot: CaseSolutionShot; caption?: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.figure
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col gap-solution-caption"
    >
      <div className="relative h-solution-shot w-full overflow-hidden rounded-card bg-surface">
        <Image
          src={shot.src}
          alt={shot.alt}
          width={shot.width}
          height={shot.height}
          // Отдаём экспорт @4x как есть: оптимизатор пережимал его до 640px
          // с качеством 75, и мелкий текст на экранах размывался.
          unoptimized
          className="absolute left-1/2 h-auto max-w-full -translate-x-1/2"
          // Положение телефона в карточке — как в макете.
          style={{ top: shot.top }}
        />
      </div>
      {caption && <figcaption className="text-center text-body text-muted">{caption}</figcaption>}
    </motion.figure>
  );
}
