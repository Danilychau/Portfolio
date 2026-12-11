/**
 * Прокрутка листинга «Канта» в первом телефоне кейса «Кант. Редизайн страницы листинга»
 * (src/components/PhoneScroll.tsx). Исходники — Figma tLMCldCaWlKblZclby6JBQ, фрейм 2508:33139:
 * мокап «PHONE 2» 2508:33865 (та же картинка 1985×4096, что и kant-listing-1) и длинный
 * экран «-» 2508:33410 (390×2379 pt, экспорт @4x).
 *
 * Файлы в /images/cases/kant-listing-scroll/, у каждого — ширины под экран ×1…×8 и native:
 * - frame: мокап, в котором вырезано окно между статус-баром и панелью Safari «kant.ru»;
 *   корпус, 9:41, Dynamic Island и панель Safari — из макета, без изменений;
 * - content: длинный экран целиком — то, что прокручивается под окном.
 */

const DIR = "/images/cases/kant-listing-scroll";

/** Ширина дисплея на странице × плотность: ширины файлов content. */
const SCREEN_WIDTHS = [160, 240, 320, 480, 640, 960, 1280] as const;

/** Размер мокапа, px. */
const mockup = { width: 1985, height: 4096 } as const;
/** Дисплей: отступ от края мокапа, размер и скругление, px мокапа. */
const screen = { inset: 85, width: 1815, height: 3926, radius: 257 } as const;

const srcSet = (name: string, widths: readonly number[], nativeWidth: number) =>
  [...widths.map((w) => `${DIR}/${name}-${w}.webp ${w}w`), `${DIR}/${name}-native.webp ${nativeWidth}w`].join(", ");

const frameWidths = SCREEN_WIDTHS.map((w) => Math.round((w * mockup.width) / screen.width));

export const phoneScroll = {
  mockup,
  screen,
  /**
   * Длинный экран, pt: ширина и высота. Окно в мокапе: верх — под статус-баром (54 pt),
   * низ — по верхней границе панели Safari (3790 px мокапа = 796,1 pt от верха дисплея).
   */
  page: { width: 390, height: 2379, windowBottom: 796.1 },
  /** В мокапе экран опущен на 11,1 pt (51,7 px мокапа) — с этого кадра анимация начинается. */
  startOffset: 11.1,
  images: {
    frame: {
      src: `${DIR}/frame-native.webp`,
      srcSet: srcSet("frame", frameWidths, mockup.width),
      // Колонка 550px: три экрана по 175. До md — два экрана в половину ширины.
      sizes: "(min-width: 768px) 175px, 50vw",
    },
    content: {
      src: `${DIR}/content-native.webp`,
      srcSet: srcSet("content", SCREEN_WIDTHS, 1560),
      sizes: "(min-width: 768px) 160px, 46vw",
      width: 1560,
      height: 9516,
    },
  },
  /** Сглаживание прокрутки: пружина без перелёта (передемпфирована), догоняет скролл за ~0,3 с. */
  spring: { stiffness: 180, damping: 32, mass: 0.6, restDelta: 0.0001 },
} as const;
