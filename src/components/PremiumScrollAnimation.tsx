"use client";

import { useEffect, useRef, type CSSProperties } from "react";

import { PremiumHeader, premiumHeaderAt } from "@/components/PremiumHeader";
import { premiumScroll } from "@/data/premium-scroll";

const { mockup, screen, page, header, images, scroll, barBlur } = premiumScroll;

/** Длина в пикселях мокапа → CSS: --u = ширина телефона / ширина мокапа. */
const u = (px: number) => `calc(var(--u) * ${px})`;
/** pt экрана iOS → пиксели мокапа. */
const PT = screen.width / page.width;

/** Сдвиг контента на `y` pt — в процентах его собственной высоты, без привязки к ширине карточки. */
const shift = (y: number) => `translateY(${(-(y / page.contentHeight) * 100).toFixed(4)}%)`;

/** Прокрутка, pt, с которой hero-кнопка целиком спрятана под шапкой. */
const HEADER_AT = premiumHeaderAt(header.heroButtonBottom);

/** Текущая прокрутка контента, pt — из его transform в эту секунду анимации. */
function scrolledPt(content: HTMLElement) {
  const height = content.offsetHeight;
  if (!height) return scroll.start;
  const { m42 } = new DOMMatrixReadOnly(getComputedStyle(content).transform);
  return (-m42 / height) * page.contentHeight;
}

/** Ключевые кадры из сценария: позиции и паузы → offset 0…1, easing на каждом переходе. */
function buildTimeline() {
  const total = scroll.steps.reduce((sum, step) => sum + ("hold" in step ? step.hold : step.duration), 0);
  const frames: Keyframe[] = [{ offset: 0, transform: shift(scroll.start), easing: scroll.easing }];
  let time = 0;
  let y: number = scroll.start;
  for (const step of scroll.steps) {
    if ("hold" in step) {
      time += step.hold;
    } else {
      time += step.duration;
      y = step.to;
    }
    frames.push({ offset: time / total, transform: shift(y), easing: scroll.easing });
  }

  // Подложка статус-бара: 0 вверху, 1 с начала первого перехода и до конца возврата наверх.
  const firstMove = ("hold" in scroll.steps[0] ? scroll.steps[0].hold : 0) / total;
  const fade = scroll.barFade / total;
  const bar: Keyframe[] = [
    { offset: 0, opacity: 0 },
    { offset: firstMove, opacity: 0, easing: "ease-out" },
    { offset: firstMove + fade, opacity: 1 },
    { offset: 1 - fade, opacity: 1, easing: "ease-in" },
    { offset: 1, opacity: 0 },
  ];

  return { total, frames, bar };
}

/**
 * Нахлёст экрана под рамку, px мокапа (≈ 3,5px на странице). Край экрана ровно по вырезу
 * рамки давал просвет: сглаженные края двух слоёв пропускали фон страницы. Чёрный
 * борт рамки — от 39 до 85px, поэтому подложка за него не выходит.
 */
const BLEED = 40;

/** Чёрная подложка под рамкой: дисплей + нахлёст; clip-path дублирует border-radius для Safari. */
const screenBox: CSSProperties = {
  left: u(screen.inset - BLEED),
  top: u(screen.inset - BLEED),
  width: u(screen.width + BLEED * 2),
  height: u(screen.height + BLEED * 2),
  borderRadius: u(screen.radius + BLEED),
  clipPath: `inset(0 round ${u(screen.radius + BLEED)})`,
};

/** Сам дисплей внутри подложки: размер и место — как в мокапе, без нахлёста. */
const displayBox: CSSProperties = {
  left: u(BLEED),
  top: u(BLEED),
  width: u(screen.width),
  height: u(screen.height),
};

/** Материал баров: чёрный 70% + Background blur (Figma Blur 40 = CSS blur 20pt). */
const barMaterial: CSSProperties = {
  backdropFilter: `blur(${u(barBlur * PT)})`,
  WebkitBackdropFilter: `blur(${u(barBlur * PT)})`,
};

/**
 * Второй телефон кейса «МТС Музыка. Вместе с Premium»: страница МТС Premium сама
 * прокручивается с остановками на блоках, по кругу ~9,5 с. Слои снизу вверх: контент
 * (двигается только transform) → подложка статус-бара → таб-бар с мини-плеером →
 * рамка телефона с Dynamic Island и 9:41. Когда hero-кнопка уходит под верх экрана,
 * появляется компактная шапка «МТС Premium · Подключить» (Figma 2495:19452) — её
 * видимость считается от текущего сдвига контента, поэтому она всегда в такт скроллу. Анимация идёт, пока телефон на экране;
 * при prefers-reduced-motion стоит первый кадр — как мокап в Figma 2491:19444.
 */
export function PremiumScrollAnimation({ alt }: { alt: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLImageElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const content = contentRef.current;
    const bar = barRef.current;
    const headerEl = headerRef.current;
    if (!root || !content || !bar || !headerEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const { total, frames, bar: barFrames } = buildTimeline();
    const timing: KeyframeAnimationOptions = { duration: total * 1000, iterations: Infinity };
    const animations = [content.animate(frames, timing), bar.animate(barFrames, timing)];
    animations.forEach((animation) => animation.pause());

    // Шапка: каждый кадр сверяется со сдвигом контента, атрибут меняется только на пороге.
    let frame = 0;
    const syncHeader = () => {
      headerEl.toggleAttribute("data-visible", scrolledPt(content) >= HEADER_AT);
      frame = requestAnimationFrame(syncHeader);
    };

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      animations.forEach((animation) => (entry.isIntersecting ? animation.play() : animation.pause()));
      if (entry.isIntersecting) frame = requestAnimationFrame(syncHeader);
    });
    observer.observe(root);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      animations.forEach((animation) => animation.cancel());
    };
  }, []);

  return (
    <div ref={rootRef} role="img" aria-label={alt} className="@container absolute inset-0 flex items-center select-none">
      <div
        aria-hidden
        className="relative w-full"
        style={{ "--u": `calc(100cqw / ${mockup.width})`, aspectRatio: `${mockup.width} / ${mockup.height}` } as CSSProperties}
      >
        <div className="absolute isolate overflow-hidden bg-premium-screen" style={screenBox}>
          <div className="absolute overflow-hidden" style={displayBox}>
            {/* eslint-disable-next-line @next/next/no-img-element -- заранее уменьшенные файлы, без оптимизатора */}
            <img
              ref={contentRef}
              src={images.content.src}
              srcSet={images.content.srcSet}
              sizes={images.content.sizes}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute top-0 left-0 w-full max-w-none will-change-transform"
              style={{ transform: shift(scroll.start) }}
            />

            {/* Статус-бар: подложка появляется, когда под него уходит контент. 9:41 и остров — в рамке. */}
            <div
              ref={barRef}
              className="absolute inset-x-0 top-0 bg-premium-bar opacity-0"
              style={{ ...barMaterial, height: u(page.statusBar * PT) }}
            />

            {/* Компактная шапка: над контентом и подложкой статус-бара, под рамкой с 9:41. */}
            <PremiumHeader ref={headerRef} />

            {/* Таб-бар с мини-плеером: размытая подложка, сверху иконки и текст (на чёрном → screen). */}
            <div className="absolute inset-x-0 bottom-0 bg-premium-bar" style={{ ...barMaterial, height: u(page.tabBar * PT) }} />
            {/* eslint-disable-next-line @next/next/no-img-element -- заранее уменьшенные файлы, без оптимизатора */}
            <img
              src={images.tabBar.src}
              srcSet={images.tabBar.srcSet}
              sizes={images.tabBar.sizes}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute bottom-0 left-0 w-full max-w-none mix-blend-screen"
            />
          </div>
        </div>

        {/* Рамка телефона — верхний слой: корпус, Dynamic Island, статус-бар 9:41. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- заранее уменьшенные файлы, без оптимизатора */}
        <img
          src={images.frame.src}
          srcSet={images.frame.srcSet}
          sizes={images.frame.sizes}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full"
        />
      </div>
    </div>
  );
}
