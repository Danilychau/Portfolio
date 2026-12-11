import type { CSSProperties } from "react";

import { appLaunch } from "@/data/app-launch";

const { images, mockup, screen, icon, island, swipe } = appLaunch;

/** Длина в пикселях мокапа → CSS: --u = ширина телефона / ширина мокапа. */
const u = (px: number) => `calc(var(--u) * ${px})`;

/**
 * Маска дисплея: скругление как у экрана телефона. clip-path дублирует border-radius —
 * Safari не всегда обрезает по border-radius слои, которые двигает анимация.
 */
const displayClip: CSSProperties = {
  borderRadius: u(screen.radius),
  clipPath: `inset(0 round ${u(screen.radius)})`,
};

/** Прямоугольник дисплея в мокапе, обрезанный по маске дисплея. */
const screenBox: CSSProperties = {
  left: u(screen.inset),
  top: u(screen.inset),
  width: u(screen.width),
  height: u(screen.height),
  ...displayClip,
};

/** Иконка idpay в координатах дисплея. */
const iconBox: CSSProperties = {
  left: u(icon.x - screen.inset),
  top: u(icon.y - screen.inset),
  width: u(icon.size),
  height: u(icon.size),
  borderRadius: u(icon.radius),
};

/**
 * Приложение «сидит» в иконке: равномерный scale до стороны иконки, сдвиг центра
 * дисплея в центр иконки и обрезка до квадрата со скруглением иконки (в масштабе
 * приложения). Значения подставляются в @keyframes launch-app (globals.css).
 */
const scale = icon.size / screen.width;
const launchVars = {
  "--launch-dx": u(icon.x + icon.size / 2 - (screen.inset + screen.width / 2)),
  "--launch-dy": u(icon.y + icon.size / 2 - (screen.inset + screen.height / 2)),
  "--launch-scale": scale,
  "--launch-clip-y": u((screen.height - screen.width) / 2),
  "--launch-icon-r": u(icon.radius / scale),
  "--launch-screen-r": u(screen.radius),
} as CSSProperties;

/** Касание свайпа в координатах дисплея: круг размером с иконку, по центру у полоски «домой». */
const swipeBox = {
  left: u(mockup.width / 2 - icon.size / 2 - screen.inset),
  top: u(swipe.y - icon.size / 2 - screen.inset),
  width: u(icon.size),
  height: u(icon.size),
  "--launch-swipe-dy": u(-swipe.distance),
} as CSSProperties;

function Picture({ base, style, className = "" }: { base: string; style?: CSSProperties; className?: string }) {
  return (
    <picture>
      <source type="image/webp" srcSet={`${base}.webp`} />
      <img src={`${base}.png`} alt="" loading="lazy" decoding="async" className={`absolute ${className}`} style={style} />
    </picture>
  );
}

/**
 * Первый телефон кейса «idpay. Пополнение счёта и СБП»: запуск приложения в iOS по кругу, 6,3 с.
 * Тап по иконке idpay → splash вырастает из иконки → снизу выезжает fullscreen СБП →
 * свайп домой: приложение уезжает вверх, под ним главный экран — первый кадр цикла. Слои снизу вверх: главный экран (корпус) →
 * главный экран внутри дисплея (уменьшается и темнеет) с тапом → приложение (splash + fullscreen) и касание свайпа →
 * Dynamic Island. Экраны — только дисплей мокапов, без острова, корпус даёт нижний слой.
 * Каждый экран обрезан своей маской дисплея (displayClip), углы картинок за скруглением
 * закрашены цветом экрана — в переходах сквозь углы не просвечивает корпус или фон.
 * Тайминги — @keyframes launch-* в globals.css. При prefers-reduced-motion стоит fullscreen.
 */
export function AppLaunchAnimation({ alt }: { alt: string }) {
  return (
    <div role="img" aria-label={alt} className="@container absolute inset-0 flex items-center select-none">
      <div
        aria-hidden
        className="relative w-full"
        style={{ "--u": `calc(100cqw / ${mockup.width})`, aspectRatio: `${mockup.width} / ${mockup.height}` } as CSSProperties}
      >
        {/* Корпус и края дисплея — мокап главного экрана целиком. */}
        <Picture base={images.home} className="inset-0 size-full" />

        {/* Главный экран внутри дисплея: при запуске уменьшается и темнеет. */}
        <div className="absolute overflow-hidden bg-launch-dim" style={screenBox}>
          <div className="launch-home absolute inset-0 overflow-hidden" style={displayClip}>
            <Picture base={images.homeScreen} className="inset-0 size-full" />
            <div className="launch-dim absolute bg-launch-dim" style={iconBox} />
            <div className="launch-tap absolute rounded-full bg-launch-tap" style={{ ...iconBox, borderRadius: undefined }} />
          </div>
        </div>

        {/* Приложение в маске дисплея: растёт из иконки, в конце уезжает вверх свайпом домой. */}
        <div className="absolute overflow-hidden" style={screenBox}>
          <div className="launch-away absolute inset-0">
            <div className="launch-fade absolute inset-0">
              <div className="launch-app absolute inset-0 overflow-hidden" style={launchVars}>
                <div className="absolute inset-0 overflow-hidden bg-launch-splash" style={displayClip}>
                  <Picture base={images.splashScreen} className="inset-0 size-full" />
                </div>
                <div className="launch-sheet absolute inset-0 overflow-hidden bg-launch-sheet" style={displayClip}>
                  <Picture base={images.fullscreenScreen} className="inset-0 size-full" />
                </div>
              </div>
            </div>
          </div>

          {/* Касание свайпа: появляется у полоски «домой» и тянет вверх. */}
          <div className="launch-swipe-move absolute" style={swipeBox}>
            <div className="launch-swipe size-full rounded-full bg-launch-tap" />
          </div>
        </div>

        {/* Dynamic Island — всегда на месте, поверх уменьшенного главного экрана и приложения. */}
        <div
          className="absolute rounded-full bg-launch-island"
          style={{ left: u(island.x), top: u(island.y), width: u(island.width), height: u(island.height) }}
        />
      </div>
    </div>
  );
}
