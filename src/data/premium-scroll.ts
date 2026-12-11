/**
 * Прокрутка страницы МТС Premium во втором телефоне кейса «МТС Музыка. Вместе с Premium»
 * (src/components/PremiumScrollAnimation.tsx). Исходники — Figma tLMCldCaWlKblZclby6JBQ:
 * мокап 2491:19444 (картинка 1985×4096, «4K») и экран 2491:19161 (375×1858 pt, экспорт @4x).
 *
 * Файлы в /images/cases/mts-music-premium-scroll/, у каждого — ширины под экран ×1…×8 и native:
 * - frame: мокап с вырезанным дисплеем; Dynamic Island и глифы статус-бара 9:41 остались в нём;
 * - content: экран без таб-бара (0…1713 pt) — то, что прокручивается;
 * - tabbar: «Tab Bar + Mini Player» (145 pt) на чёрном, кладётся поверх с mix-blend: screen;
 * - header: компактная шапка «Header 2.0» (Figma 2495:19452, 375×104 pt вместе с зоной статус-бара).
 */

const DIR = "/images/cases/mts-music-premium-scroll";

/** Ширина дисплея на странице × плотность: ширины файлов content и tabbar. */
const SCREEN_WIDTHS = [160, 240, 320, 480, 640, 960, 1280] as const;

/** Размер мокапа, px. */
const mockup = { width: 1985, height: 4096 } as const;
/** Дисплей: отступ от края мокапа, размер и скругление, px мокапа. */
const screen = { inset: 85, width: 1815, height: 3926, radius: 257 } as const;

const srcSet = (name: string, widths: readonly number[], nativeWidth: number) =>
  [...widths.map((w) => `${DIR}/${name}-${w}.webp ${w}w`), `${DIR}/${name}-native.webp ${nativeWidth}w`].join(", ");

const frameWidths = SCREEN_WIDTHS.map((w) => Math.round((w * mockup.width) / screen.width));

export const premiumScroll = {
  mockup,
  screen,
  /** Экран iOS, pt: ширина, высота прокручиваемой части, статус-бар и таб-бар. */
  page: { width: 375, contentHeight: 1713, statusBar: 54, tabBar: 145 },
  /**
   * Компактная шапка: высота от верха экрана, pt. Видна, пока нижний край кнопки
   * «Подключить бесплатно» в hero (99 + 228 + 8 + 44 = 379 pt) спрятан под шапкой:
   * кнопка в hero и кнопка в шапке не видны одновременно.
   */
  header: { height: 104, heroButtonBottom: 379 },
  /** Background blur таб-бара в Figma — Blur 40, в CSS это blur(20pt). */
  barBlur: 20,
  images: {
    frame: {
      src: `${DIR}/frame-native.webp`,
      srcSet: srcSet("frame", frameWidths, mockup.width),
      // Колонка 550px: три экрана по 175. До md — два экрана в половину ширины.
      sizes: "(min-width: 768px) 175px, 50vw",
    },
    content: {
      src: `${DIR}/content-native.webp`,
      srcSet: srcSet("content", SCREEN_WIDTHS, 1500),
      sizes: "(min-width: 768px) 160px, 46vw",
    },
    tabBar: {
      src: `${DIR}/tabbar-native.webp`,
      srcSet: srcSet("tabbar", SCREEN_WIDTHS, 1500),
      sizes: "(min-width: 768px) 160px, 46vw",
    },
    header: {
      src: `${DIR}/header-native.webp`,
      srcSet: srcSet("header", SCREEN_WIDTHS, 1500),
      sizes: "(min-width: 768px) 160px, 46vw",
    },
  },
  /**
   * Сценарий прокрутки: позиция — на сколько pt экран прокручен, длительность — в секундах.
   * Первая позиция — как в мокапе Figma (экран там уже прокручен на 13,5 pt).
   * Остановки: заголовок блока встаёт на 20 pt ниже статус-бара; в конце экран
   * докручен до низа, карточка «МТС Музыка 169 ₽/мес» целиком над таб-баром.
   */
  scroll: {
    start: 13.5,
    steps: [
      { hold: 1 }, // Hero
      { to: 377, duration: 1.4 }, // «Преимущества подписки» (заголовок блока на 451 pt)
      { hold: 0.8 },
      { to: 911, duration: 1.6 }, // «Что ещё может МТС Premium» (985 pt)
      { hold: 0.8 },
      { to: 1046, duration: 1.2 }, // «Если нужна только музыка» — низ страницы
      { hold: 1.5 },
      { to: 13.5, duration: 1.2 }, // назад наверх
    ],
    easing: "cubic-bezier(0.45, 0, 0.2, 1)",
    /** Подложка статус-бара проявляется, когда контент уходит под него, и гаснет вверху (как в iOS). */
    barFade: 0.3,
  },
} as const;
