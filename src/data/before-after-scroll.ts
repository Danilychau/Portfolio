import { premiumScroll } from "./premium-scroll";

/**
 * Прокрутка экранов «До / Сейчас» в «Решении» кейса «МТС Музыка. Вместе с Premium»
 * (src/components/BeforeAfterScroll.tsx). Размеры — в pt экрана iOS (ширина 375).
 * Корпус — мокап с вырезанным дисплеем, тот же, что в premium-scroll.ts (остров и 9:41 в нём),
 * уменьшенный ровно под ширину телефона 224px: @1x–@4x.
 */

const FRAME_DIR = "/images/cases/mts-music-premium-scroll";

export const beforeAfterScroll = {
  /** Геометрия корпуса и дисплея, px мокапа. */
  mockup: premiumScroll.mockup,
  screen: premiumScroll.screen,
  /** Ширина экрана в макете, pt. */
  pageWidth: premiumScroll.page.width,
  frame: {
    src: `${FRAME_DIR}/frame-native.webp`,
    srcSet: [224, 448, 672, 896].map((w) => `${FRAME_DIR}/frame-${w}.webp ${w}w`).join(", "),
    sizes: "224px",
  },
  /** Ширина дисплея на странице: 224px × 1815 / 1985. */
  screenSizes: "205px",
  /** Мини-плеер с таб-баром, прибит к низу экрана. */
  tabBar: "/cases/mts/tabbar.png",
  /** Подложка статус-бара, pt: сплошной чёрный, затем градиент до прозрачного. */
  statusBar: { solid: 50, fade: 24 },
  /** Скорость прокрутки вниз, pt/с — общая для обоих телефонов. */
  speed: 300,
  /** Длительности, с: разгон и торможение, паузы вверху и внизу, возврат наверх. */
  ramp: 0.6,
  holdTop: 1.5,
  holdBottom: 1.5,
  back: 1,
} as const;
