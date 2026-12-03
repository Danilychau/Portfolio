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
 * Экран только в исходном качестве: 1985×4096 без потерь (WebP lossless и PNG)
 * при любой плотности экрана. Файлы: <base>-4k.webp и <base>-4k.png.
 */
export function phoneScreen4k(base: string, size: keyof typeof SIZES, alt: string): MockupImage {
  const { width, height } = SIZES[size];
  return { src: `${base}-4k.png`, webpSrcSet: `${base}-4k.webp`, width, height, alt };
}
