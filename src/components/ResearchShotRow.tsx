import { Carousel } from "@/components/Carousel";
import type { CaseBenchmarkInsight } from "@/data/types";

/**
 * Ряд скриншотов инсайта (Figma 7530:4776, 7530:4786): карточки
 * 177.856×165.839 через 8px (три ровно заполняют колонку 550). На светлой
 * подложке с полем 4.8px и скруглением 28.8px, сам кадр скруглён на 24px.
 * До sm — та же карусель по два, что у телефонов.
 */
export function ResearchShotRow({ label, shots }: Pick<CaseBenchmarkInsight, "label" | "shots">) {
  return (
    <Carousel
      label={label}
      size="shots"
      items={shots.map((shot) => (
        <div key={shot.src} className="rounded-research-shot bg-card p-research-shot-pad sm:h-research-shot-h">
          <picture>
            {/* srcSet с описателями ширины (337w, 589w). Кадр ~168px, но sizes — 337px:
                двойной запас по плотности, на ретине и при увеличении страницы
                берётся полный кадр, мелкий текст на скриншотах остаётся чётким */}
            {shot.webpSrcSet && <source type="image/webp" srcSet={shot.webpSrcSet} sizes="337px" />}
            {/* Мимо next/image: точный кадр из макета, без оптимизатора */}
            <img
              src={shot.src}
              srcSet={shot.srcSet}
              sizes="337px"
              width={shot.width}
              height={shot.height}
              alt={shot.alt}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="block h-auto w-full rounded-research-shot-inner sm:h-full"
            />
          </picture>
        </div>
      ))}
    />
  );
}
