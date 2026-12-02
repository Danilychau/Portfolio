import type { CSSProperties } from "react";

import type { MockupImage } from "@/data/types";

/**
 * Экран из макета: <picture> с плотностями @2x/@3x/@4x (WebP и PNG).
 * Мимо next/image: точный экспорт из Figma, без оптимизатора.
 */
export function ScreenImage({
  image,
  className,
  style,
}: {
  image: MockupImage;
  className: string;
  style?: CSSProperties;
}) {
  return (
    <picture className="contents">
      {image.webpSrcSet && <source type="image/webp" srcSet={image.webpSrcSet} />}
      <img
        src={image.src}
        srcSet={image.srcSet}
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
