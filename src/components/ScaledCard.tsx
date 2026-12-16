import type { CSSProperties } from "react";

import { CardGallery } from "@/components/CardGallery";
import { ChipsScroll } from "@/components/ChipsScroll";
import { ScreenImage } from "@/components/ScreenImage";
import type { ScaledCardContent } from "@/data/types";

/** Ширина подложки в макете. */
const CARD_WIDTH = 550;
/** Карточка с подписью: до sm подписи нет, и телефон в размере макета помещается уже в 350px. */
const LABELED_CARD_WIDTH = 350;

/**
 * Подложка 550px блока «Решение» Канта (Figma 7572:3569): телефон по центру
 * или со сдвигом left, лишнее обрезано краями. Если подложка уже, чем нужно,
 * она уменьшается вместе с содержимым.
 * Подпись слева (Figma 7575:3988) и сдвиг телефона — только с sm.
 */
export function ScaledCard({ card }: { card: ScaledCardContent }) {
  const { height, image, top, left = (CARD_WIDTH - image.width) / 2, label, gallery, chips } = card;
  const fullSizeFrom = label ? LABELED_CARD_WIDTH : CARD_WIDTH;
  /** px макета → px на странице. */
  const scaled = (value: number) => `calc(${value} * min(1px, 100cqw / ${fullSizeFrom}))`;

  const screenClass = "absolute inset-x-0 mx-auto sm:left-(--screen-left) sm:mx-0";
  const screenStyle = { top: scaled(top), width: scaled(image.width), "--screen-left": scaled(left) } as CSSProperties;

  return (
    <div data-reveal className="@container">
      <div className="relative overflow-hidden rounded-card bg-surface" style={{ height: scaled(height) }}>
        {/* До картинки: рамка телефона закрывает края строки */}
        {chips && (
          <div className={screenClass} style={{ ...screenStyle, aspectRatio: `${image.width} / ${image.height}` }}>
            <ChipsScroll chips={chips} />
          </div>
        )}
        <ScreenImage
          image={image}
          sizes={`${image.width}px`}
          className={screenClass}
          style={screenStyle}
        />
        {gallery && (
          <div className={screenClass} style={{ ...screenStyle, aspectRatio: `${image.width} / ${image.height}` }}>
            <CardGallery gallery={gallery} />
          </div>
        )}
        {label && (
          <p className="absolute top-6 left-5 hidden text-body-medium whitespace-nowrap text-black sm:block">{label}</p>
        )}
      </div>
    </div>
  );
}
