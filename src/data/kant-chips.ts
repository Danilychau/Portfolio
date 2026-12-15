import type { ChipsScrollContent } from "./types";

const DIR = "/images/cases/kant-listing-chips";

/** Ширина всей строки чипсов на странице, px: под неё уменьшены файлы @1x–@4x. */
const WIDTH = 776;

/**
 * Строка чипсов в пункте «Шапка каталога» (Figma 7635:4480, src/components/ChipsScroll.tsx):
 * экспорт фрейма целиком — 8 чипсов с отступами 8. Текст — картинкой: шрифт Gilroy без веб-лицензии.
 * Геометрия — в пикселях картинки телефона header-window (287×593): это header с прозрачным окном на месте чипсов.
 */
export const kantChips: ChipsScrollContent = {
  strip: {
    src: `${DIR}/chips@4x.webp`,
    srcSet: [
      ...[1, 2, 3, 4].map((density) => `${DIR}/chips@${density}x.webp ${WIDTH * density}w`),
      `${DIR}/chips-native.webp 4616w`,
    ].join(", "),
    // До 590px подложка уже 550px, и телефон уменьшается вместе с ней
    sizes: `(min-width: 590px) ${WIDTH}px, 143vw`,
    width: WIDTH,
    height: 27,
  },
  screen: { width: 287, height: 593 },
  /** Шире дисплея (12.3…274.3) на 3.3px с каждой стороны: края уходят под чёрную рамку. */
  window: { left: 9, top: 158, width: 268.6, height: 31 },
  /** От края window: 3.3 под рамкой и 10.7 от края дисплея, как у заголовка «Распродажа»; справа в конце — столько же. */
  inset: 14,
};
