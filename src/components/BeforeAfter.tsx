import { ScrollingScreen, ScrollTimeline } from "@/components/BeforeAfterScroll";
import { ScreenImage } from "@/components/ScreenImage";
import type { BeforeAfterPair, BeforeAfterShot, BeforeAfterVariant } from "@/data/types";

/** Отличия макетов: отступ подписи, сдвиг телефона от центра. */
const VARIANTS: Record<BeforeAfterVariant, { gap: string; phone: string }> = {
  default: { gap: "gap-before-after-caption", phone: "left-1/2" },
  compact: { gap: "gap-before-after-caption-tight", phone: "left-[calc(50%-0.5px)]" },
  medium: { gap: "gap-solution-caption", phone: "left-[calc(50%-0.5px)]" },
};

/**
 * Сравнение «До / Сейчас» (Figma 7530:4810): две колонки по 271px через 8px.
 * В колонке — карточка 271×511 (фон surface, скругление 28px), телефон 224px
 * по центру в 24px от верха; под карточкой через 20px подпись Regular, muted, по центру.
 * compact — подпись через 12px, телефон на 0.5px левее центра, МТС Музыка «Вместе с Premium» (Figma 7542:8319).
 * medium — подпись через 16px, телефон так же, Кант (Figma 7572:3556).
 * До sm колонки идут друг под другом — двум телефонам по 224px в ряд не хватает места.
 * Если у экранов есть scroll, они прокручиваются на общем таймлайне (BeforeAfterScroll).
 */
export function BeforeAfter({ pair, variant = "default" }: { pair: BeforeAfterPair; variant?: BeforeAfterVariant }) {
  const className = "grid gap-x-bento gap-y-solution-shots sm:grid-cols-2";
  const shots = pair.map((shot) => <Shot key={shot.image.src} shot={shot} variant={variant} />);

  return pair.some((shot) => shot.scroll) ? (
    <ScrollTimeline className={className}>{shots}</ScrollTimeline>
  ) : (
    <div data-reveal className={className}>{shots}</div>
  );
}

function Shot({ shot, variant }: { shot: BeforeAfterShot; variant: BeforeAfterVariant }) {
  const { image, caption, scroll } = shot;
  const styles = VARIANTS[variant];
  const phone = `absolute top-before-after-top w-before-after-screen -translate-x-1/2 ${styles.phone}`;

  return (
    <figure className={`flex flex-col ${styles.gap}`}>
      <div className="relative h-before-after overflow-hidden rounded-card bg-surface">
        <ScreenImage
          image={image}
          sizes="448px"
          className={phone}
        />
        {scroll && <ScrollingScreen scroll={scroll} className={phone} />}
      </div>
      <figcaption className="text-center text-body text-muted">{caption}</figcaption>
    </figure>
  );
}
