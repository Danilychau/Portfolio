import { useEffect, useRef, useState, type FocusEvent, type PointerEvent, type TransitionEvent } from "react";

/** Минимальный отступ карточки от края окна. */
export const CARD_EDGE = 16;

interface HoverCardOptions {
  /** Высота карточки: по ней решаем, хватает ли места сверху. */
  height: number;
  /** Зазор между ссылкой и карточкой. */
  gap: number;
  /** Задержка скрытия после ухода курсора, мс. */
  closeDelay?: number;
}

interface Placement {
  side: "top" | "bottom";
  /** Положение ссылки в документе: карточка прокручивается вместе с ней. */
  left: number;
  top: number;
  bottom: number;
}

/** Закрывает открытую карточку: одновременно открыта только одна. */
let closeCurrent: (() => void) | null = null;

/** Во время интро главной слово ещё не проявилось: карточка и подсказка не должны опережать текст. */
export function isHiddenByIntro(anchor: HTMLElement): boolean {
  const word = anchor.querySelector("[data-word]");
  return word !== null && Number(getComputedStyle(word).opacity) < 0.5;
}

/** Над ссылкой; если сверху не помещается — снизу. */
function place(anchor: HTMLElement, height: number, gap: number): Placement {
  const rect = anchor.getBoundingClientRect();
  const need = height + gap + CARD_EDGE;
  const below = document.documentElement.clientHeight - rect.bottom;

  return {
    side: rect.top >= need || (below < need && rect.top > below) ? "top" : "bottom",
    left: rect.left + window.scrollX,
    top: rect.top + window.scrollY,
    bottom: rect.bottom + window.scrollY,
  };
}

/**
 * Карточка у ссылки: открывается при наведении и фокусе с клавиатуры, закрывается по Esc.
 * На тач-устройствах не открывается. Карточку нужно рендерить в портале внутри обёртки
 * с anchorProps: для React переход курсора со ссылки на карточку тогда не считается уходом.
 */
export function useHoverCard({ height, gap, closeDelay = 0 }: HoverCardOptions) {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const openFrame = useRef(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [placement, setPlacement] = useState<Placement | null>(null);
  const [open, setOpen] = useState(false);
  const mounted = placement !== null;

  function hide() {
    clearTimeout(closeTimer.current);
    cancelAnimationFrame(openFrame.current);
    setOpen(false);
  }

  function show() {
    if (!anchorRef.current || !window.matchMedia("(hover: hover)").matches) return;
    if (isHiddenByIntro(anchorRef.current)) return;
    closeCurrent?.();
    closeCurrent = hide;
    clearTimeout(closeTimer.current);
    setPlacement(place(anchorRef.current, height, gap));
    if (open || "CSSStartingStyleRule" in window) return setOpen(true);
    // Safari до 17.5 без @starting-style: карточка сначала рисуется закрытой, потом открывается переходом.
    openFrame.current = requestAnimationFrame(() => {
      openFrame.current = requestAnimationFrame(() => setOpen(true));
    });
  }

  /** Убирает карточку сразу, без анимации. */
  function remove() {
    hide();
    setPlacement(null);
  }

  useEffect(
    () => () => {
      clearTimeout(closeTimer.current);
      cancelAnimationFrame(openFrame.current);
    },
    [],
  );

  useEffect(() => {
    if (!mounted) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    // После изменения окна координаты устарели.
    const handleResize = () => {
      setOpen(false);
      setPlacement(null);
    };
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [mounted]);

  return {
    anchorRef,
    placement,
    open,
    remove,
    anchorProps: {
      onPointerEnter: (event: PointerEvent) => {
        if (event.pointerType !== "touch") show();
      },
      onPointerLeave: () => {
        if (closeDelay === 0) return hide();
        clearTimeout(closeTimer.current);
        closeTimer.current = setTimeout(() => setOpen(false), closeDelay);
      },
      onFocus: (event: FocusEvent) => {
        if (event.target.matches(":focus-visible")) show();
      },
      onBlur: hide,
    },
    /** Закрытая карточка удаляется, когда доиграл её собственный переход. */
    onTransitionEnd: (event: TransitionEvent) => {
      if (!open && event.target === event.currentTarget) setPlacement(null);
    },
  };
}
