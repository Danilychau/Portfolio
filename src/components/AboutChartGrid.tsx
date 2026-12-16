import { GrowthWave } from "@/components/GrowthWave";
import { StatCaption } from "@/components/StatCaption";
import { StatCard } from "@/components/StatCard";
import type { CaseAboutChartGrid, CaseMetric } from "@/data/types";

/**
 * Сетка карточек «О продукте» у МТС Музыки «Пейволл» (Figma 7525:4514):
 * sm+ — слева тёмная карточка 271×300 на две строки, справа две метрики
 * 271×146 через gap-bento 8px. Ниже sm — одна колонка, карточки во всю ширину.
 */
export function AboutChartGrid({ grid }: { grid: CaseAboutChartGrid }) {
  const [revenue, churn] = grid.metrics;

  return (
    <div data-reveal className="grid gap-bento sm:grid-cols-2">
      <ChartCard {...grid.chart} />
      <RevenueCard metric={revenue} />
      <ChurnCard metric={churn} />
    </div>
  );
}

/** «Показатель Delta CLV вырос» с волной роста (Figma 7525:4518). */
function ChartCard({ title, text }: CaseAboutChartGrid["chart"]) {
  return (
    <div className="relative isolate h-bento-chart overflow-hidden rounded-card bg-card-ink sm:row-span-2">
      {/* Заголовок в 24px сверху и 20px слева; подпись в 144px от верха: 24 + 3 × 36 + 12 */}
      <div className="px-5 pt-6">
        <p className="w-[228px] text-card-headline text-on-dark italic">{title}</p>
        <StatCaption value={text} className="mt-3 w-[217px] text-card-lead text-on-dark-muted" />
      </div>

      {/*
        Волна роста: путь строится под ширину карточки (GrowthWave, src/lib/growth-wave.ts),
        поля 20px по бокам и 24px снизу; свечение за краем обрезает overflow-hidden карточки.
      */}
      <GrowthWave />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-card-hero" />
    </div>
  );
}

/** «~₽7 млн / выручки в год с нового paywall» (Figma 7525:4515): число в 35px от верха. */
function RevenueCard({ metric }: { metric: CaseMetric }) {
  return (
    <StatCard
      metric={metric}
      gradient="--gradient-metric-revenue"
      className="h-bento-stat bg-surface pt-[35px]"
      captionClassName="w-[219.24px]"
    />
  );
}

/** «−8% / снижение общего числа отписок за 2 месяца» (Figma 7525:4525). */
function ChurnCard({ metric }: { metric: CaseMetric }) {
  return (
    <div className="relative h-bento-stat overflow-hidden rounded-card bg-surface max-sm:h-auto">
      {/* В макете число отцентровано по точке 50% − 65px = 70.5px от левого края карточки 271px */}
      <p className="absolute top-6 left-[70.5px] -translate-x-1/2 bg-(image:--gradient-metric-churn) bg-clip-text text-center text-metric leading-metric-steps whitespace-nowrap text-transparent italic">
        {metric.value}
      </p>
      <div className="absolute inset-x-5 top-[82px] max-sm:static max-sm:mx-5 max-sm:mt-[82px] max-sm:mb-6">
        <StatCaption value={metric.caption} className="w-[228px] max-w-full text-card-body" />
      </div>
    </div>
  );
}
