"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";

import { CARD_EDGE, useHoverCard } from "@/lib/use-hover-card";

const IMAGE_CARD = { width: 200, height: 160 }; // Figma 7610:71702

/** Зазор между поднятым словом и карточкой. */
const GAP = 12;
const CLOSE_DELAY = 100;

/** По левому краю ссылки, но не ближе CARD_EDGE к краям окна. */
function cardLeft(left: number, width: number): number {
  const max = document.documentElement.clientWidth - CARD_EDGE - width;
  return Math.round(Math.max(CARD_EDGE, Math.min(left, max)));
}

interface ProjectLinkProps {
  text: string;
  /** Картинка карточки целиком: путь от public без суффикса, файлы @1x–@4x.webp. */
  image: string;
}

/**
 * Название проекта с карточкой при наведении. Перехода пока нет.
 * Карточка анимируется утилитой link-card на тех же токенах --link-*, что и само слово.
 * Карточка — в портале у <body>, чтобы её не обрезали родители.
 * Слово (link-word) остаётся поднятым, пока открыта карточка.
 */
export function ProjectLink({ text, image }: ProjectLinkProps) {
  const { anchorRef, anchorProps, placement, open, onTransitionEnd } = useHoverCard({
    height: IMAGE_CARD.height,
    gap: GAP,
    closeDelay: CLOSE_DELAY,
  });

  // Файлы ровно под пиксели экрана: иначе браузер сжимает картинку и мелкий текст мылится.
  const src = `${image}@4x.webp`;
  const srcSet = [1, 2, 3, 4].map((density) => `${image}@${density}x.webp ${density}x`).join(", ");

  // Картинка загружается заранее, чтобы карточка не появлялась пустой.
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    const preload = new window.Image();
    preload.fetchPriority = "low";
    preload.srcset = srcSet;
    preload.src = src;
  }, [src, srcSet]);

  return (
    <span ref={anchorRef} className="cursor-default [display:inline-block]" {...anchorProps}>
      {/* Двигается только само слово, область наведения стоит на месте */}
      <span data-word="" className="[display:inline-block]">
        <span data-open={open || undefined} className="link-word [display:inline-block]">
          {text}
        </span>
      </span>

      {placement &&
        createPortal(
          // Поле обёртки (GAP + подъём ссылки) — невидимый мостик между ссылкой и карточкой.
          <div
            aria-hidden="true"
            className={`absolute ${open ? "z-70" : "pointer-events-none z-60"}`}
            style={{
              left: cardLeft(placement.left, IMAGE_CARD.width),
              top: `calc(${Math.round(placement.side === "top" ? placement.top - GAP - IMAGE_CARD.height : placement.bottom)}px - var(--link-lift))`,
              [placement.side === "top" ? "paddingBottom" : "paddingTop"]:
                placement.side === "top" ? `calc(${GAP}px + var(--link-lift))` : GAP,
            }}
          >
            <div
              data-open={open || undefined}
              className="link-card relative cursor-default overflow-hidden rounded-hover-card bg-foreground"
              style={IMAGE_CARD}
              onTransitionEnd={onTransitionEnd}
            >
              <picture>
                <img
                  src={src}
                  srcSet={srcSet}
                  {...IMAGE_CARD}
                  alt=""
                  draggable={false}
                  className="block max-w-none"
                />
              </picture>
            </div>
          </div>,
          document.body,
        )}
    </span>
  );
}
