import { ScreenImage } from "@/components/ScreenImage";
import type { BeforeAfterPair, BeforeAfterShot } from "@/data/types";

/**
 * Сравнение «До / Сейчас» (Figma 7530:4810): две колонки по 271px через 8px.
 * В колонке — карточка 271×511 (фон surface, скругление 28px), телефон 224px
 * по центру в 24px от верха; под карточкой через 20px подпись Regular, muted, по центру.
 * compact — подпись через 12px, телефон на 0.5px левее центра, МТС Музыка «Вместе с Premium» (Figma 7542:8319).
 * До sm колонки идут друг под другом — двум телефонам по 224px в ряд не хватает места.
 */
export function BeforeAfter({ pair, compact = false }: { pair: BeforeAfterPair; compact?: boolean }) {
  return (
    <div className="grid gap-x-bento gap-y-solution-shots sm:grid-cols-2">
      {pair.map((shot) => (
        <Shot key={shot.image.src} shot={shot} compact={compact} />
      ))}
    </div>
  );
}

function Shot({ shot, compact }: { shot: BeforeAfterShot; compact: boolean }) {
  const { image, caption } = shot;

  return (
    <figure className={`flex flex-col ${compact ? "gap-before-after-caption-tight" : "gap-before-after-caption"}`}>
      <div className="relative h-before-after overflow-hidden rounded-card bg-surface">
        <ScreenImage
          image={image}
          sizes="448px"
          className={`absolute top-before-after-top w-before-after-screen -translate-x-1/2 ${compact ? "left-[calc(50%-0.5px)]" : "left-1/2"}`}
        />
      </div>
      <figcaption className="text-center text-body text-muted">{caption}</figcaption>
    </figure>
  );
}
