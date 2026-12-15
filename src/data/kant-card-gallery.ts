import type { CardGalleryContent } from "./types";

const DIR = "/images/cases/kant-listing-gallery";

/** Ширина окна галереи на странице, px: под неё уменьшены файлы @1x–@6x. */
const WIDTH = 127;

const photo = (n: number) => ({
  src: `${DIR}/photo-${n}@4x.webp`,
  srcSet: [1, 2, 3, 4, 6].map((density) => `${DIR}/photo-${n}@${density}x.webp ${WIDTH * density}w`).join(", "),
});

/**
 * Галерея лонгборда в пункте «Карточка товара» (Figma 7634:4406, src/components/CardGallery.tsx).
 * Порядок фото — как в макете. Геометрия — в пикселях исходника экрана card-4k.png (1985×4096).
 */
export const kantCardGallery: CardGalleryContent = {
  photos: [photo(1), photo(2), photo(3)],
  // До 590px подложка уже 550px, и телефон уменьшается вместе с ней
  sizes: `(min-width: 590px) ${WIDTH}px, 24vw`,
  /** Сердечко и цвета товара — стоят поверх фото. */
  controls: `${DIR}/controls.svg`,
  screen: { width: 1985, height: 4096 },
  window: { left: 104, top: 1406, width: 879, height: 1181, radius: 74.4 },
  dots: { left: 376.5, top: 1125.5, width: 37.2, height: 9.3, step: 46.5 },
};
