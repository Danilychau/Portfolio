"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

import { PremiumHeader, premiumHeaderAt } from "@/components/PremiumHeader";
import { beforeAfterScroll } from "@/data/before-after-scroll";
import type { ScreenScroll } from "@/data/types";

const { mockup, screen, pageWidth, frame, tabBar, statusBar, screenSizes, speed, ramp, holdTop, holdBottom, back } =
  beforeAfterScroll;

/** Длина в пикселях мокапа → CSS: --u = ширина телефона / ширина мокапа. */
const u = (px: number) => `calc(var(--u) * ${px})`;
/** pt экрана iOS → пиксели мокапа. */
const PT = screen.width / pageWidth;
/** Высота дисплея, pt. */
const VIEWPORT = screen.height / PT;

// Точные кривые равноускоренного движения: на стыке с линейным участком скорость не скачет.
const ACCELERATE = "cubic-bezier(0.3333, 0, 0.6667, 0.3333)";
const DECELERATE = "cubic-bezier(0.3333, 0.6667, 0.6667, 1)";
const RETURN = "cubic-bezier(0.45, 0, 0.55, 1)";

/** Разгон, с: на совсем короткой дистанции он короче, чтобы хватило места затормозить. */
const rampFor = (distance: number) => Math.min(ramp, distance / speed);
/** Время прокрутки вниз, с. */
const scrollTime = (distance: number) => distance / speed + rampFor(distance);

/** Высота картинки и дистанция прокрутки, pt — из реальных размеров файла. */
function measure(image: HTMLImageElement) {
  const height = (image.naturalHeight / image.naturalWidth) * pageWidth;
  const bottomSpace = Number(image.dataset.bottomSpace);
  return { height, distance: Math.max(0, height + bottomSpace - VIEWPORT) };
}

/** Кадры одного экрана на общем таймлайне: сдвиг — в процентах высоты картинки, от ширины не зависит. */
function buildFrames({ height, distance }: ReturnType<typeof measure>, longest: number, total: number): Keyframe[] {
  const at = (time: number, y: number, easing = "linear"): Keyframe => ({
    offset: Math.min(1, time / total),
    transform: `translateY(${(-(y / height) * 100).toFixed(4)}%)`,
    easing,
  });
  const accel = rampFor(distance);
  const rampDistance = (speed * accel) / 2;
  const end = holdTop + scrollTime(distance);

  return [
    at(0, 0),
    at(holdTop, 0, ACCELERATE),
    at(holdTop + accel, rampDistance),
    at(end - accel, distance - rampDistance, DECELERATE),
    at(end, distance),
    at(holdTop + longest + holdBottom, distance, RETURN),
    at(total, 0),
  ];
}

/**
 * Общий таймлайн для экранов ScrollingScreen внутри children. Все едут с одной скоростью:
 * короткий доезжает раньше и ждёт длинный, наверх возвращаются вместе. Анимация идёт,
 * пока блок на экране. Пока картинки не загрузились (или файла нет) и при
 * prefers-reduced-motion остаётся статичный мокап под слоями.
 */
export function ScrollTimeline({ className, children }: { className: string; children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const contents = [...root.querySelectorAll<HTMLImageElement>("[data-scroll-content]")];
    const images = [...root.querySelectorAll<HTMLImageElement>("[data-scroll-screen] img")];
    let animations: Animation[] = [];
    let observer: IntersectionObserver | undefined;
    let cancelled = false;

    // Шапка — как в PremiumScrollAnimation: каждый кадр сверяется со сдвигом своего экрана.
    const headers = contents.flatMap((content) => {
      const header = content.parentElement?.querySelector<HTMLImageElement>("[data-show-at]");
      return header ? [{ content, header, showAt: Number(header.dataset.showAt) }] : [];
    });
    let frameId = 0;
    const syncHeaders = () => {
      for (const { content, header, showAt } of headers) {
        const { m42 } = new DOMMatrixReadOnly(getComputedStyle(content).transform);
        header.toggleAttribute("data-visible", (-m42 / content.offsetWidth) * pageWidth >= showAt);
      }
      frameId = requestAnimationFrame(syncHeaders);
    };

    const start = () => {
      if (cancelled) return;
      const sizes = contents.map(measure);
      const longest = Math.max(...sizes.map(({ distance }) => scrollTime(distance)));
      const total = holdTop + longest + holdBottom + back;

      animations = contents.map((content, i) => {
        const animation = content.animate(buildFrames(sizes[i], longest, total), {
          duration: total * 1000,
          iterations: Infinity,
        });
        animation.pause();
        return animation;
      });
      root.toggleAttribute("data-scroll-ready", true);

      observer = new IntersectionObserver((entries) => {
        const visible = entries[entries.length - 1].isIntersecting;
        const time = animations[0].currentTime;
        for (const animation of animations) {
          animation.currentTime = time;
          if (visible) animation.play();
          else animation.pause();
        }
        cancelAnimationFrame(frameId);
        if (visible && headers.length > 0) frameId = requestAnimationFrame(syncHeaders);
      });
      observer.observe(root);
    };

    // Картинки грузим сами, когда до блока меньше экрана: у незагруженной картинки высота 0,
    // и внутри overflow-clip ленивая загрузка браузера для неё не срабатывает.
    const loader = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        loader.disconnect();
        for (const image of images) image.loading = "eager";
        // Нет хотя бы одного файла — остаётся статичный мокап.
        Promise.all(images.map((image) => image.decode())).then(start, () => {});
      },
      { rootMargin: "100% 0px" },
    );
    loader.observe(root);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      loader.disconnect();
      observer?.disconnect();
      animations.forEach((animation) => animation.cancel());
      root.removeAttribute("data-scroll-ready");
    };
  }, []);

  return (
    <div ref={rootRef} className={`group/scroll ${className}`}>
      {children}
    </div>
  );
}

/** Дисплей в мокапе; clip-path дублирует скругление для Safari. */
const screenBox: CSSProperties = {
  left: u(screen.inset),
  top: u(screen.inset),
  width: u(screen.width),
  height: u(screen.height),
  borderRadius: u(screen.radius),
  clipPath: `inset(0 round ${u(screen.radius)})`,
};

const statusBarHeight = statusBar.solid + statusBar.fade;

/**
 * Живой телефон поверх статичного мокапа, того же размера (className). Слои снизу вверх:
 * длинный экран (двигается только он) → таб-бар → подложка статус-бара →
 * шапка «МТС Premium · Подключить», если задана, → корпус с островом и 9:41.
 */
export function ScrollingScreen({ scroll, className }: { scroll: ScreenScroll; className: string }) {
  return (
    <div
      aria-hidden
      data-scroll-screen
      className={`@container pointer-events-none opacity-0 select-none group-data-scroll-ready/scroll:opacity-100 ${className}`}
      style={{ aspectRatio: `${mockup.width} / ${mockup.height}` }}
    >
      <div className="absolute inset-0" style={{ "--u": `calc(100cqw / ${mockup.width})` } as CSSProperties}>
        <div className="absolute isolate overflow-clip bg-premium-screen" style={screenBox}>
          {/* eslint-disable-next-line @next/next/no-img-element -- готовый экспорт, без оптимизатора */}
          <img
            data-scroll-content
            data-bottom-space={scroll.bottomSpace ?? 0}
            src={scroll.src}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute top-0 left-0 h-auto w-full max-w-none will-change-transform"
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- готовый экспорт, без оптимизатора */}
          <img
            src={tabBar}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute bottom-0 left-0 h-auto w-full max-w-none"
          />
          <div
            className="absolute inset-x-0 top-0 bg-linear-to-b from-premium-screen to-transparent"
            style={
              {
                height: u(statusBarHeight * PT),
                "--tw-gradient-from-position": `${(statusBar.solid / statusBarHeight) * 100}%`,
              } as CSSProperties
            }
          />
          {scroll.heroButtonBottom !== undefined && (
            <PremiumHeader sizes={screenSizes} showAt={premiumHeaderAt(scroll.heroButtonBottom)} />
          )}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- заранее уменьшенные файлы, без оптимизатора */}
        <img
          src={frame.src}
          srcSet={frame.srcSet}
          sizes={frame.sizes}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full"
        />
      </div>
    </div>
  );
}
