import type { BeforeAfterPair, BeforeAfterShot } from "@/data/types";

/**
 * Сравнение «До / Сейчас» (Figma 7530:4810): две колонки по 271px через 8px.
 * В колонке — карточка 271×511 (фон surface, скругление 28px), телефон 224px
 * по центру в 24px от верха; под карточкой через 20px подпись, muted, по центру.
 * До sm колонки идут друг под другом — двум телефонам по 224px в ряд не хватает места.
 */
export function BeforeAfter({ pair }: { pair: BeforeAfterPair }) {
  return (
    <div className="grid gap-x-bento gap-y-solution-shots sm:grid-cols-2">
      {pair.map((shot) => (
        <Shot key={shot.image.src} shot={shot} />
      ))}
    </div>
  );
}

/**
 * Экран: srcset с плотностями @2x/@3x/@4x (PNG и WebP).
 * Мимо next/image: точный экспорт из макета, без оптимизатора.
 */
function Shot({ shot }: { shot: BeforeAfterShot }) {
  const { image, caption } = shot;

  return (
    <figure className="flex flex-col gap-before-after-caption">
      <div className="relative h-before-after overflow-hidden rounded-card bg-surface">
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
            className="absolute top-before-after-top left-1/2 block h-auto w-before-after-screen max-w-full -translate-x-1/2 select-none"
          />
        </picture>
      </div>
      <figcaption className="text-center text-body text-muted">{caption}</figcaption>
    </figure>
  );
}
