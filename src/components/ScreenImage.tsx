import type { CSSProperties } from "react";

import type { MockupImage } from "@/data/types";

/**
 * Экран из макета: <picture> с описателями ширины (WebP и PNG) — @2x, @3x,
 * @4x и исходник «4K». sizes — двойная ширина экрана: на ретине и при
 * увеличении страницы браузер берёт файл с запасом, вплоть до 4K.
 * У phoneScreenSharp sizes свои: файл ровно под пиксели экрана.
 * Мимо next/image: точный экспорт из Figma, без оптимизатора.
 */
export function ScreenImage({
  image,
  sizes,
  className,
  style,
}: {
  image: MockupImage;
  /** Двойная ширина экрана в CSS-пикселях, например "448px". */
  sizes: string;
  className: string;
  style?: CSSProperties;
}) {
  return (
    <picture className="contents">
      {image.webpSrcSet && <source type="image/webp" srcSet={image.webpSrcSet} sizes={image.sizes ?? sizes} />}
      <img
        src={image.src}
        srcSet={image.srcSet}
        sizes={image.sizes ?? sizes}
        width={image.width}
        height={image.height}
        alt={image.alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        style={style}
        className={`block h-auto max-w-full select-none ${className}`}
      />
    </picture>
  );
}
