import type { MockupImage } from "./types";

/** Размер телефона в макете и ширины файлов @2x, @3x, @4x. */
const SIZES = {
  /** «До / Сейчас»: 224×462 в карточке 271×511. */
  pair: { width: 224, height: 462.2, files: [448, 672, 896] },
  /** Карточка во всю колонку: 286.67×592. */
  card: { width: 286.671, height: 591.5, files: [574, 860, 1147] },
  /** Экран в ленте «Проблемы»: 175×362. */
  strip: { width: 175, height: 362, files: [350, 525, 700] },
} as const;

/**
 * Экран «Решения»: @2x, @3x, @4x и исходник заливки из Figma 1985×4096 («4K»),
 * PNG и WebP q95. Описатели ширины (w); компонент ставит sizes = двойная
 * ширина экрана, поэтому на ретине и при увеличении страницы грузится до 4K.
 * base — путь от public без суффикса и расширения.
 */
export function phoneScreen(base: string, size: keyof typeof SIZES, alt: string): MockupImage {
  const { width, height, files } = SIZES[size];
  const widths = [
    ["@2x", files[0]],
    ["@3x", files[1]],
    ["@4x", files[2]],
    ["-4k", 1985],
  ] as const;
  const srcSet = (ext: "png" | "webp") => widths.map(([suffix, w]) => `${base}${suffix}.${ext} ${w}w`).join(", ");

  return { src: `${base}@2x.png`, srcSet: srcSet("png"), webpSrcSet: srcSet("webp"), width, height, alt };
}

/**
 * Ширина @1x-файла и sizes. Экран на странице стоит по целым пикселям и ровно
 * такой ширины — иначе браузер сглаживает картинку и текст мылится.
 */
const DISPLAY: Record<keyof typeof SIZES, { width: number; sizes: string }> = {
  pair: { width: 224, sizes: "224px" },
  card: { width: 287, sizes: "287px" },
  // До sm экран занимает половину карусели; 55vw — с запасом, чтобы файл не растягивался
  strip: { width: 174, sizes: "(min-width: 640px) 174px, 55vw" },
};

/**
 * Экран, уменьшенный заранее ровно под пиксели экрана: @1x–@4x (WebP lossless, lanczos3)
 * и исходник 4K для увеличенной страницы. Один 4K-файл браузер сжимает в 4–9 раз
 * грубым фильтром, и мелкий текст мылится. PNG 4K — для браузеров без WebP.
 */
export function phoneScreenSharp(base: string, size: keyof typeof SIZES, alt: string): MockupImage {
  const { width, height } = SIZES[size];
  const display = DISPLAY[size];
  const files = [1, 2, 3, 4].map((density) => `${base}@${density}x.webp ${display.width * density}w`);

  return {
    src: `${base}-4k.png`,
    webpSrcSet: [...files, `${base}-4k.webp 1985w`].join(", "),
    sizes: display.sizes,
    width,
    height,
    alt,
  };
}
