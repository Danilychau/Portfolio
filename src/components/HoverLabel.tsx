"use client";

import Image from "next/image";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
} from "react";
import { createPortal } from "react-dom";

import type { ProjectSite } from "@/data/types";
import { isHiddenByIntro } from "@/lib/use-hover-card";

/** Отступ плашки от слова по вертикали. */
const GAP = 8;
/** Ближе этого к краю окна плашка не подходит. */
const EDGE = 8;
/** Задержка закрытия после ухода курсора, мс. */
const CLOSE_DELAY = 100;

/** Закрывает открытую плашку: одновременно открыта только одна. */
let closeCurrent: (() => void) | null = null;

/** До целого пикселя экрана, чтобы текст плашки не мылился. */
function snap(value: number): number {
  return Math.round(value * window.devicePixelRatio) / window.devicePixelRatio;
}

/**
 * Над словом по его левому краю. Не помещается справа — сдвиг влево, сверху — под словом.
 * Поле обёртки со стороны слова — невидимый мостик: по нему курсор доходит до плашки.
 */
function placeAtWord(word: HTMLElement, bridge: HTMLElement, label: HTMLElement) {
  // Если слово перенеслось, первый прямоугольник — его часть на первой строке.
  const rect = (word.firstElementChild ?? word).getClientRects()[0] ?? word.getBoundingClientRect();
  const maxX = document.documentElement.clientWidth - EDGE - label.offsetWidth;
  const top = rect.top - GAP - label.offsetHeight;
  const above = top >= EDGE;

  bridge.style.paddingBottom = above ? `${GAP}px` : "0";
  bridge.style.paddingTop = above ? "0" : `${GAP}px`;
  bridge.style.translate = `${snap(Math.max(EDGE, Math.min(rect.left, maxX)))}px ${snap(above ? top : rect.bottom)}px`;
}

interface HoverLabelProps {
  text: string;
  /** Сайт, который открывают и слово, и плашка. */
  site: ProjectSite;
}

/**
 * Слово и плашка над ним — ссылки на сайт. Плашка открывается наведением и фокусом с клавиатуры,
 * закрывается уходом курсора, по Esc и по нажатию мимо. Тап по слову сразу открывает сайт.
 * Слово (link-word) остаётся поднятым, пока открыта плашка.
 * Плашка — в портале у <body>; координаты пишутся прямо в стиль, без ререндера.
 * События React из портала всплывают к слову, поэтому переход на плашку — не уход.
 * Внешний вид и переходы — утилита hover-label в globals.css.
 */
export function HoverLabel({ text, site }: HoverLabelProps) {
  const wordRef = useRef<HTMLAnchorElement>(null);
  const bridgeRef = useRef<HTMLDivElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Закрыли по Esc под курсором: не открывать снова, пока курсор не уйдёт.
  const dismissed = useRef(false);
  // Портал появляется при первом открытии и остаётся: так доигрывает исчезновение.
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);

  function hide() {
    clearTimeout(closeTimer.current);
    setOpen(false);
  }

  function show() {
    clearTimeout(closeTimer.current);
    if (open || !wordRef.current || isHiddenByIntro(wordRef.current)) return;
    closeCurrent?.();
    closeCurrent = hide;
    setMounted(true);
    setOpen(true);
  }

  function handlePointer(event: PointerEvent) {
    if (event.pointerType !== "touch" && !dismissed.current) show();
  }

  function handlePointerLeave(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    dismissed.current = false;
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      // Слово ещё в фокусе с клавиатуры.
      if (!wordRef.current?.matches(":focus-visible")) setOpen(false);
    }, CLOSE_DELAY);
  }

  function handleFocus(event: FocusEvent) {
    if (event.target.matches(":focus-visible")) show();
  }

  function handleBlur({ relatedTarget }: FocusEvent) {
    // Без relatedTarget фокус ушёл из окна, например в открытую вкладку.
    if (relatedTarget && relatedTarget !== wordRef.current && relatedTarget !== linkRef.current) hide();
  }

  // Иконка загружается заранее, чтобы плашка не появлялась без неё.
  useEffect(() => {
    new window.Image().src = site.icon;
    return () => clearTimeout(closeTimer.current);
  }, [site.icon]);

  // Плашка ставится при открытии и держится за слово при прокрутке.
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      if (!wordRef.current || !bridgeRef.current || !linkRef.current) return;
      placeAtWord(wordRef.current, bridgeRef.current, linkRef.current);
    };
    place();
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      dismissed.current = Boolean(wordRef.current?.matches(":hover") || bridgeRef.current?.matches(":hover"));
      clearTimeout(closeTimer.current);
      setOpen(false);
    };
    const handleOutside = (event: globalThis.PointerEvent) => {
      const target = event.target as Node;
      if (!wordRef.current?.contains(target) && !bridgeRef.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    document.addEventListener("pointerdown", handleOutside);
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("pointerdown", handleOutside);
    };
  }, [open]);

  return (
    <span
      className="[display:inline-block]"
      onPointerEnter={handlePointer}
      onPointerMove={handlePointer}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <a
        ref={wordRef}
        href={site.href}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-sm [display:inline-block] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        {/* Двигается только само слово, область наведения стоит на месте */}
        <span data-word="" className="[display:inline-block]">
          <span data-open={open || undefined} className="link-word link-underline">
            {text}
          </span>
        </span>
      </a>
      {mounted &&
        createPortal(
          // inert: закрытая плашка не ловит ни курсор, ни фокус, пока доигрывает исчезновение.
          <div ref={bridgeRef} inert={!open} className="pointer-events-auto fixed top-0 left-0 z-80">
            <a
              ref={linkRef}
              href={site.href}
              target="_blank"
              rel="noopener noreferrer"
              // С клавиатуры тот же сайт открывает само слово.
              tabIndex={-1}
              data-open={open || undefined}
              className="hover-label origin-bottom-left"
            >
              <Image src={site.icon} alt="" width={16} height={16} loading="eager" draggable={false} className="size-4 shrink-0" />
              {site.href.replace("https://", "")}
            </a>
          </div>,
          document.body,
        )}
    </span>
  );
}
