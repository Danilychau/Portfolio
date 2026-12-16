import { StatCaption } from "@/components/StatCaption";
import type { CaseAboutPhotoGrid, CaseMetric } from "@/data/types";

/**
 * Сетка карточек «О продукте» у Кант «Листинг» (Figma 7572:3477):
 * sm+ — слева тёмная карточка 271×313 на две строки, справа «75%+» 271×142
 * и «+5%» 271×163 через gap-bento 8px. Ниже sm — одна колонка во всю ширину.
 */
export function AboutPhotoGrid({ grid }: { grid: CaseAboutPhotoGrid }) {
  const [traffic, conversion] = grid.metrics;

  return (
    <div data-reveal className="grid gap-bento sm:grid-cols-2">
      <PhotoCard {...grid.hero} />
      <MetricCard metric={traffic} className="h-bento-traffic pt-[33px]" />
      <MetricCard metric={conversion} className="h-bento-lead pt-6" />
    </div>
  );
}

/** «15–30 тыс.» с фото и оранжевым свечением снизу (Figma 7572:3484). */
function PhotoCard({ title, text, photo }: CaseAboutPhotoGrid["hero"]) {
  return (
    <div className="relative isolate h-bento-photo overflow-hidden rounded-card bg-card-dark max-sm:h-auto sm:row-span-2">
      {/*
        Кадр 322×184 у нижнего края, на 26px левее карточки. Ниже sm карточка высотой
        с «+5%», фото во всю карточку, текст поверх него на лёгком затемнении.
        Слои снизу вверх: свечение, фото с прозрачным фоном, затемнение сверху.
      */}
      <div className="absolute bottom-0 left-0 h-[184px] w-full max-sm:h-full bg-(image:--gradient-kant-glow) sm:-left-[26px] sm:w-[322px]">
        <picture>
          {photo.webpSrcSet && <source type="image/webp" srcSet={photo.webpSrcSet} />}
          {/* Мимо next/image: точный экспорт из макета, без оптимизатора */}
          <img
            src={photo.src}
            width={photo.width}
            height={photo.height}
            alt={photo.alt}
            loading="lazy"
            decoding="async"
            className="absolute top-0 left-[-1.74%] h-full w-[101.76%] max-w-none object-cover max-sm:object-[50%_30%]"
          />
        </picture>
        {/* На 1px выше кадра: иначе на дробных пикселях сверху видна кромка фото */}
        <div aria-hidden="true" className="absolute inset-x-0 -top-px bottom-0 bg-(image:--gradient-kant-fade) max-sm:bg-(image:--gradient-kant-scrim)" />
      </div>

      {/* Заголовок в 24px сверху и 20px слева, подпись 14/20 через 12px (до sm — 8px) */}
      <div className="relative px-5 pt-6 max-sm:pb-[55px]">
        <p className="text-card-headline whitespace-nowrap text-on-dark italic">{title}</p>
        <StatCaption value={text} className="mt-3 max-sm:mt-2 w-[217px] text-card-body text-on-dark-soft max-sm:text-on-dark" />
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-card-hero" />
    </div>
  );
}

/** «75%+» и «+5%» (Figma 7572:3478, 7572:3481): подпись в 55px от верха числа. */
function MetricCard({ metric, className }: { metric: CaseMetric; className: string }) {
  return (
    <div className={`overflow-hidden rounded-card bg-card px-5 max-sm:h-auto max-sm:py-6 ${className}`}>
      <p className="text-metric whitespace-nowrap text-kant italic">{metric.value}</p>
      <StatCaption value={metric.caption} className="mt-[8.02px] max-w-[221px] text-card-body" />
    </div>
  );
}
