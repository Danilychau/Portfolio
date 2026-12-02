import { RichText } from "@/components/RichText";
import type { CaseAboutChartGrid, CaseMetric } from "@/data/types";

const IMAGES = "/images/cases/mts-music-paywall-about";

/**
 * Сетка карточек «О продукте» у МТС Музыки «Пейволл» (Figma 7525:4514):
 * sm+ — слева тёмная карточка 271×300 на две строки, справа две метрики
 * 271×146 через gap-bento 8px. Ниже sm — одна колонка, карточки во всю ширину.
 */
export function AboutChartGrid({ grid }: { grid: CaseAboutChartGrid }) {
  const [revenue, churn] = grid.metrics;

  return (
    <div className="grid gap-bento sm:grid-cols-2">
      <ChartCard {...grid.chart} />
      <RevenueCard metric={revenue} />
      <ChurnCard metric={churn} />
    </div>
  );
}

/** «Показатель Delta CLV вырос» с кривой графика (Figma 7525:4518). */
function ChartCard({ title, text }: CaseAboutChartGrid["chart"]) {
  return (
    <div className="relative isolate h-bento-chart overflow-hidden rounded-card bg-card-ink sm:row-span-2">
      {/* Заголовок в 24px сверху и 20px слева; подпись в 144px от верха: 24 + 3 × 36 + 12 */}
      <div className="pt-6 pl-5">
        <p className="w-[228px] text-card-headline text-on-dark italic">{title}</p>
        <p className="mt-3 w-[217px] text-card-lead text-on-dark-muted">{text}</p>
      </div>

      {/*
        Кривая — два SVG из макета: свечение (Vector 436) и линия (Vector 437).
        У линии убран размывающий фильтр из экспорта (blur 0.5): без него край чёткий.
        Обе в рамке 243×69 на (14, 207); SVG шире рамки на поля под размытие и скруглённые концы.
        Рамка карточки 271px стоит по центру — на sm+ это вся карточка,
        на мобильном кривая остаётся по центру широкой карточки.
      */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 w-[271px] -translate-x-1/2">
        {/* eslint-disable-next-line @next/next/no-img-element -- декоративный SVG из макета */}
        <img
          src={`${IMAGES}/chart-glow.svg`}
          alt=""
          width={286}
          height={112}
          className="absolute top-[185.5px] left-[-7.5px] max-w-none"
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- декоративный SVG из макета */}
        <img
          src={`${IMAGES}/chart-line.svg`}
          alt=""
          width={247}
          height={73}
          className="absolute top-[205px] left-[12px] max-w-none"
        />
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-card-hero" />
    </div>
  );
}

/** «~₽7 млн / выручки в год с нового paywall» (Figma 7525:4515). */
function RevenueCard({ metric }: { metric: CaseMetric }) {
  return (
    <div className="h-bento-stat overflow-hidden rounded-card bg-surface pt-[35px] pl-5">
      <p className="w-fit bg-(image:--gradient-metric-revenue) bg-clip-text text-metric whitespace-nowrap text-transparent italic">
        {metric.value}
      </p>
      {/* Подпись в 90px от верха: 35 + 46.98 + 8.02 */}
      <p className="mt-[8.02px] w-[219.24px] max-w-[calc(100%-20px)] text-card-body">
        <RichText value={metric.caption} />
      </p>
    </div>
  );
}

/** «−8% / снижение общего числа отписок за 2 месяца» (Figma 7525:4525). */
function ChurnCard({ metric }: { metric: CaseMetric }) {
  return (
    <div className="relative h-bento-stat overflow-hidden rounded-card bg-surface">
      {/* В макете число отцентровано по точке 50% − 65px = 70.5px от левого края карточки 271px */}
      <p className="absolute top-6 left-[70.5px] -translate-x-1/2 bg-(image:--gradient-metric-churn) bg-clip-text text-center text-metric leading-metric-steps whitespace-nowrap text-transparent italic">
        {metric.value}
      </p>
      <p className="absolute top-[82px] left-5 w-[228px] max-w-[calc(100%-40px)] text-card-body">
        <RichText value={metric.caption} />
      </p>
    </div>
  );
}
