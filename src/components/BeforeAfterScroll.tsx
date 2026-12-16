"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

import { PremiumHeader, premiumHeaderAt } from "@/components/PremiumHeader";
import { beforeAfterScroll } from "@/data/before-after-scroll";
import type { ScreenScroll, SingleScreenScroll, SlicedScreenScroll } from "@/data/types";

const { mockup, screen, pageWidth, frame, tabBar, statusBar, screenSizes, speed, ramp, holdTop, holdBottom, back } =
  beforeAfterScroll;

/** Длина в пикселях мокапа → CSS: --u = ширина телефона / ширина мокапа. */
const u = (px: number) => `calc(var(--u) * ${px})`;
/** pt экрана iOS → пиксели мокапа. */
const PT = screen.width / pageWidth;
/** Высота дисплея, pt. */
const VIEWPORT = screen.height / PT;
/** Ширина телефона на странице, px (sizes корпуса), и сколько pt экрана в одном CSS-пикселе. */
const PHONE_WIDTH = 224;
const PT_PER_PX = mockup.width / PHONE_WIDTH / PT;

// Точные кривые равноускоренного движения: на стыке с линейным участком скорость не скачет.
const ACCELERATE = "cubic-bezier(0.3333, 0, 0.6667, 0.3333)";
const DECELERATE = "cubic-bezier(0.3333, 0.6667, 0.6667, 1)";
const RETURN = "cubic-bezier(0.45, 0, 0.55, 1)";

/** Разгон, с: на совсем короткой дистанции он короче, чтобы хватило места затормозить. */
const rampFor = (distance: number) => Math.min(ramp, distance / speed);
/** Время прокрутки вниз, с. */
const scrollTime = (distance: number) => distance / speed + rampFor(distance);

/** Высота экрана и дистанция прокрутки, pt: у нарезанного заданы в разметке, у картинки — из размеров файла. */
function measure(content: HTMLElement) {
  if (!(content instanceof HTMLImageElement)) {
    return { height: Number(content.dataset.height), distance: Number(content.dataset.distance) };
  }
  const image = content;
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

    const contents = [...root.querySelectorAll<HTMLElement>("[data-scroll-content]")];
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
    <div ref={rootRef} data-reveal className={`group/scroll ${className}`}>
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

/** Живой телефон поверх статичного мокапа, того же размера (className). */
export function ScrollingScreen({ scroll, className }: { scroll: ScreenScroll; className: string }) {
  const sliced = "slices" in scroll;

  return (
    <div
      aria-hidden
      data-scroll-screen
      className={`@container pointer-events-none opacity-0 select-none group-data-scroll-ready/scroll:opacity-100 ${className}`}
      style={{ aspectRatio: `${mockup.width} / ${mockup.height}` }}
    >
      <div className="absolute inset-0" style={{ "--u": `calc(100cqw / ${mockup.width})` } as CSSProperties}>
        {sliced ? <SlicedLayers scroll={scroll} /> : <SingleLayers scroll={scroll} />}
        {/* eslint-disable-next-line @next/next/no-img-element -- заранее уменьшенные файлы, без оптимизатора */}
        <img
          src={sliced ? scroll.frame.src : frame.src}
          srcSet={sliced ? scroll.frame.srcSet : frame.srcSet}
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

/**
 * Нарезанная страница под окном мокапа. Ширина, отступы и стыки кусков — целые пиксели:
 * двигается весь столбик одним слоем, поэтому между кусками нет щелей.
 */
function SlicedLayers({ scroll }: { scroll: SlicedScreenScroll }) {
  const { slices, overlays = [], windowBottom, contentBottom, top } = scroll;
  /** pt макета → CSS px. */
  const px = (pt: number) => (pt / scroll.pageWidth) * scroll.width;
  const height = px(contentBottom);
  const visible = (windowBottom / mockup.width) * PHONE_WIDTH - top;
  const distance = height - visible;

  return (
    // Скругление дисплея — на всю высоту телефона: страница стоит по целым пикселям телефона, а не дисплея
    <div
      className="absolute inset-0 isolate overflow-clip bg-background"
      style={{ clipPath: `inset(${u(screen.inset)} round ${u(screen.radius)})` }}
    >
      <div
        data-scroll-content
        data-height={height * PT_PER_PX}
        data-distance={distance * PT_PER_PX}
        className="absolute will-change-transform"
        style={{ top, left: (PHONE_WIDTH - scroll.width) / 2, width: scroll.width, height }}
      >
        {slices.map((slice) => (
          // eslint-disable-next-line @next/next/no-img-element -- экспорт @3x без потерь, без оптимизатора
          <img
            key={slice.src}
            src={slice.src}
            width={slice.width}
            height={slice.height}
            alt=""
            loading="lazy"
            decoding="async"
            className="block w-full max-w-none"
            style={{ height: (slice.height / slice.width) * scroll.width }}
          />
        ))}
        {overlays.map(({ src, x, y, width, height }) => (
          // eslint-disable-next-line @next/next/no-img-element -- вектор из Figma, без оптимизатора
          <img
            key={src}
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute max-w-none"
            style={{ left: px(x), top: px(y), width: px(width), height: px(height) }}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Экран одним файлом. Слои снизу вверх: длинный экран (двигается только он) → таб-бар → подложка статус-бара →
 * шапка «МТС Premium · Подключить», если задана, → корпус с островом и 9:41.
 */
function SingleLayers({ scroll }: { scroll: SingleScreenScroll }) {
  return (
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
  );
}
