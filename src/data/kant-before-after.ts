import type { SlicedScreenScroll } from "./types";

/**
 * Прокрутка листингов «До / После» в «Решении» кейса «Кант» (src/components/BeforeAfterScroll.tsx).
 * Figma ZuZZJOpgLjkzUcSRMfTAqD: страницы 7625:3121 (375 pt) и 7625:3365 (390 pt), эталон 7625:4170.
 *
 * Файлы в /images/cases/kant-listing-before-after/, все — WebP lossless:
 * - before-1…3, after-1…3: экспорт @3x без таб-бара и панели Safari, пиксель в пиксель, разрезан
 *   по высоте. Куски, кроме последнего, высотой ровно в две ширины — стык всегда на целом пикселе;
 *   «До» обрезано по низу карточек, «После» — в AFTER_BUTTON_GAP под кнопкой;
 * - before-more, before-pager: «Показать ещё» и пагинация 7627:4374, 7627:4376 — вектор из Figma, надписи
 *   в кривых: Gilroy в проект не подключён (нужна веб-лицензия);
 * - frame-*: мокапы из эталона (page-before-4k, page-after-4k) с вырезанным окном между статус-баром
 *   и таб-баром: корпус, остров, 9:41, таб-бар и панель «kant.ru» — из макета, без изменений.
 */

/** «После»: от низа кнопки «Показать еще 8» до нижней панели телефона, pt. */
const AFTER_BUTTON_GAP = 24;
/** «До»: от низа пагинации до нижней панели, pt — как отступ под ней в макете. */
const BEFORE_PAGER_GAP = 24;

const DIR = "/images/cases/kant-listing-before-after";

const frame = (name: string) => ({
  src: `${DIR}/${name}-native.webp`,
  srcSet: [224, 448, 672, 896].map((w) => `${DIR}/${name}-${w}.webp ${w}w`).join(", "),
});

const slices = (name: string, width: number, heights: readonly number[]) =>
  heights.map((height, i) => ({ src: `${DIR}/${name}-${i + 1}.webp`, width, height }));

export const kantBeforeAfter = {
  before: {
    frame: frame("frame-before"),
    slices: slices("before", 1125, [2250, 2250, 984]),
    pageWidth: 375,
    // В эталоне «До» чуть крупнее экрана: 208px вместо 204.8
    width: 208,
    top: 9,
    windowBottom: 3453,
    // Ниже в макете ещё абзац «Kant.ru – тот самый интернет-магазин…» — прокрутка кончается на пагинации
    overlays: [
      { src: `${DIR}/before-more.svg`, x: 16, y: 1876, width: 343, height: 42 },
      { src: `${DIR}/before-pager.svg`, x: 16, y: 1934, width: 343, height: 32 },
    ],
    contentBottom: 1934 + 32 + BEFORE_PAGER_GAP,
  },
  after: {
    frame: frame("frame-after"),
    slices: slices("after", 1170, [2340, 2340, 2268]),
    pageWidth: 390,
    width: 206,
    top: 9,
    windowBottom: 3523,
    // Кнопка: y 2248, высота 44
    contentBottom: 2248 + 44 + AFTER_BUTTON_GAP,
  },
} satisfies Record<string, SlicedScreenScroll>;
