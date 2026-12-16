"use client";

import { useInView } from "framer-motion";
import { useRef } from "react";

import { CardGlow } from "@/components/CardGlow";
import { GradientText } from "@/components/GradientText";
import { StatCaption } from "@/components/StatCaption";
import { StatCard } from "@/components/StatCard";
import type { CaseAboutLogoGrid } from "@/data/types";

/**
 * Сетка карточек «О продукте» у МТС Музыки «Вместе с Premium» (Figma 7542:8204):
 * sm+ — слева чёрная карточка 271×333 на две строки, справа «A/B» 271×139
 * и «4 шага» 271×186 через gap-bento 8px. Ниже sm — одна колонка во всю ширину.
 */
export function AboutLogoGrid({ grid }: { grid: CaseAboutLogoGrid }) {
  return (
    <div data-reveal className="grid gap-bento sm:grid-cols-2">
      <LogoCard {...grid.hero} />
      <StatCard
        metric={grid.test}
        gradient="--gradient-premium-test"
        className="h-bento-test bg-card pt-6"
        captionClassName="w-[216px] leading-[18px] whitespace-pre-line"
      />
      <StepsCard {...grid.steps} />
    </div>
  );
}

/** «2% → 4% / конверсия в подписку» с логотипом (Figma 7542:8205). */
function LogoCard({ title, text }: CaseAboutLogoGrid["hero"]) {
  return (
    <div className="relative isolate h-bento-logo overflow-hidden rounded-card bg-card-black sm:row-span-2">
      {/* Пятна те же, что у карточек idpay, но на 20px ниже */}
      <div aria-hidden="true" className="absolute inset-0 translate-y-5">
        <CardGlow />
      </div>

      {/*
        Логотип (Figma 7565:3251) 202×202 с наружной обводкой 2.5px (итого 207):
        в макете 96.5px слева и 148.5px сверху. Привязан к правому краю, поэтому
        карточка обрезает его справа и снизу при любой ширине. PNG, а не SVG:
        в SVG-экспорте заливка заходит под обводку. За краем карточки продолжены крайние пиксели.
      */}
      {/* eslint-disable-next-line @next/next/no-img-element -- точный экспорт из макета, без оптимизатора */}
      <img
        src="/images/cases/mts-music-premium-about/logo@3x.png"
        alt=""
        width={207}
        height={207}
        className="absolute top-[148.5px] -right-[32.5px] max-w-none"
      />

      {/* Заголовок в 24px сверху и 20px слева, подпись 14/20 через 8px */}
      <div className="relative px-5 pt-6">
        <p className="text-card-headline whitespace-nowrap text-on-dark italic">
          {/* В Figma Inter 3, на сайте Inter 4: у него поля «%» шире на 2.6px с каждой стороны */}
          {title.split(/(%)/).map((part, index) =>
            part === "%" ? (
              <span key={index} className="-mx-[0.0825em]">
                %
              </span>
            ) : (
              part
            ),
          )}
        </p>
        <StatCaption value={text} className="mt-2 w-[217px] text-card-body text-on-dark-soft" />
      </div>
    </div>
  );
}

/** «4 шага» (Figma 7565:3258): цифра и слово — отдельные слои макета, у каждого своя заливка. */
function StepsCard({ value, unit, items }: CaseAboutLogoGrid["steps"]) {
  return (
    <div className="relative h-bento-steps overflow-hidden rounded-card bg-card-ink max-sm:h-auto">
      {/* Оба слоя отцентрованы по своим точкам: 50% − 98px = 37.5px и 50% − 46px = 89.5px */}
      <p className="absolute top-6 left-[37.5px] -translate-x-1/2 text-metric leading-metric-steps whitespace-nowrap italic">
        <GradientText gradient="--gradient-premium-steps">{value}</GradientText>
      </p>
      <p className="absolute top-[34px] left-[89.5px] -translate-x-1/2 text-metric-unit whitespace-nowrap italic">
        <GradientText gradient="--gradient-premium-steps-unit">{unit}</GradientText>
      </p>
      <Timeline items={items} />
    </div>
  );
}

/**
 * Таймлайн 231×88 (Figma 7565:3261): шаг 22px, в макете текущий — последний пункт, с ореолом.
 * Цикл 6 с (классы story-* в globals.css, рассчитаны на 4 шага): ореол скользит от точки к точке,
 * текст и буллет текущего шага белые, предстоящих — приглушены, пройденных — самые тёмные.
 * С последней точки на первую ореол не едет — гаснет и проявляется. Вне экрана — пауза,
 * при prefers-reduced-motion стоит конец цикла: активна «Доработка».
 */
function Timeline({ items }: Pick<CaseAboutLogoGrid["steps"], "items">) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);

  return (
    <div
      ref={ref}
      data-paused={inView ? undefined : ""}
      className="story absolute top-[82px] left-5 h-[88px] w-[231px] max-sm:relative max-sm:top-0 max-sm:mt-[82px] max-sm:mb-6"
    >
      <div aria-hidden="true" className="absolute -top-1 left-[7px] h-24 w-0.5 bg-(image:--gradient-timeline)" />
      <span aria-hidden="true" className={`story-ring opacity-0 ${ringClass}`} />
      <ol>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={item} className="relative h-[22px] pt-px pl-7 text-card-body whitespace-nowrap text-on-dark">
              {isLast && <span aria-hidden="true" className={`story-ring-last ${ringClass}`} />}
              {/* Непрозрачная подложка: сквозь приглушённый буллет не видна линия */}
              <span aria-hidden="true" className="absolute top-[7px] left-1 size-2 rounded-full bg-card-ink">
                <span className={`block size-full rounded-full bg-on-dark ${stepClass[index]}`} />
              </span>
              <span className={stepClass[index]}>{item}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Яркость текста и буллета шага по ходу цикла. */
const stepClass = ["story-step-1", "story-step-2", "story-step-3", "story-step-4"];

/** Ореол 16×16 вокруг точки. */
const ringClass = "absolute top-[3px] left-0 size-4 rounded-full bg-on-dark/24";
