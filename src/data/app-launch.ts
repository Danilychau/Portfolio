/**
 * Запуск idpay из главного экрана iOS в первом телефоне кейса «idpay. Пополнение
 * счёта и СБП» (src/components/AppLaunchAnimation.tsx). Исходники — Figma
 * tLMCldCaWlKblZclby6JBQ, узел 2468:17112: главный экран, splash, fullscreen СБП.
 *
 * Все мокапы нарисованы в одном корпусе 1985×4096 («4K»), поэтому геометрия —
 * в пикселях этого файла, а компонент переводит её в доли ширины телефона.
 */

const DIR = "/images/cases";

export const appLaunch = {
  /**
   * Пути от public без расширения: рядом лежат .png и .webp.
   * *-screen — только дисплей мокапа (1815×3926) без Dynamic Island: остров
   * закрашен фоном, его рисует отдельный слой поверх всех экранов.
   */
  images: {
    /** Главный экран iPhone с корпусом — нижний слой и рамка телефона. */
    home: `${DIR}/idpay-top-up-1-home`,
    homeScreen: `${DIR}/idpay-top-up-1-home-screen`,
    /** Splash idpay: фиолетовая заливка, логотип по центру, статус-бар. */
    splashScreen: `${DIR}/idpay-top-up-1-splash-screen`,
    /** Fullscreen «Пополняйте счёт idpay через СБП». */
    fullscreenScreen: `${DIR}/idpay-top-up-1-fullscreen-screen`,
  },
  /** Размер мокапа, px. */
  mockup: { width: 1985, height: 4096 },
  /** Дисплей: отступ от края мокапа (одинаковый со всех сторон), размер и скругление. */
  screen: { inset: 85, width: 1815, height: 3926, radius: 257 },
  /** Иконка idpay на главном экране (нижний ряд сетки): левый верхний угол, сторона, скругление. */
  icon: { x: 649, y: 2715, size: 270, radius: 60 },
  /** Dynamic Island: левый верхний угол и размер (скругление — половина высоты). */
  island: { x: 706, y: 147, width: 573, height: 168 },
  /** Свайп домой: центр касания по вертикали (у полоски «домой») и путь вверх. */
  swipe: { y: 3880, distance: 1300 },
} as const;
