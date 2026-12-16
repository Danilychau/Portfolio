import { ResearchSummary } from "@/components/ResearchSummary";
import { SectionTitle } from "@/components/SectionTitle";
import type { CaseResearchMarketplacesContent } from "@/data/types";

/**
 * «Исследование» Канта (Figma 7572:3635): «Бенчмарки», карточки 271×178 через 8px
 * (до sm — друг под другом), наблюдения и вывод с оранжевым маркером.
 * Между частями и наблюдениями 40px.
 */
export function MarketplacesResearch({ content }: { content: CaseResearchMarketplacesContent }) {
  const { title, benchmarks, compared, marketplaces, insights, summary } = content;

  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle>{title}</SectionTitle>

      <div className="flex flex-col gap-research">
        <div className="flex flex-col gap-3">
          <h3 className="text-body-medium">{benchmarks.title}</h3>
          <p className="text-body">{benchmarks.text}</p>
        </div>

        <div data-reveal className="grid gap-bento sm:grid-cols-2">
          <ComparedCard {...compared} />
          <MarketplacesCard {...marketplaces} />
        </div>

        {insights.map((insight) => (
          <div key={insight.title} className="flex flex-col gap-insight">
            <h3 className="text-body-medium">{insight.title}</h3>
            <p className="text-body">{insight.text}</p>
          </div>
        ))}

        <ResearchSummary text={summary} variant="kant" />
      </div>
    </div>
  );
}

/** Светлая карточка «Что сравнивал» (Figma 7572:3645). */
function ComparedCard({ title, items }: CaseResearchMarketplacesContent["compared"]) {
  return (
    <div className="flex h-marketplaces-card-mobile flex-col justify-between rounded-card bg-card px-5 pt-6 pb-5 sm:h-marketplaces-card">
      <h3 className="text-card-label">{title}</h3>
      <ul className="flex flex-col gap-2">
        {items.map(({ icon, text }) => (
          <li key={text} className="flex items-center gap-3 text-caption leading-5">
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG из макета */}
            <img src={icon} alt="" width={16} height={16} className="shrink-0" />
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Тёмная карточка с логотипами и списком маркетплейсов (Figma 7572:3657). */
function MarketplacesCard({ logos, text }: CaseResearchMarketplacesContent["marketplaces"]) {
  return (
    <div className="flex h-marketplaces-card-mobile flex-col justify-between rounded-card px-5 pt-6 pb-5 sm:h-marketplaces-card text-on-dark [background:var(--kant-marketplaces-bg)]">
      {/* Слоты 28×28 с шагом 20px; SVG 32×32 — вместе с обводкой 2px снаружи */}
      <div aria-hidden="true" className="flex">
        {logos.map((src) => (
          <span key={src} className="size-7 shrink-0 not-last:-mr-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG из макета */}
            <img src={src} alt="" width={32} height={32} className="-m-0.5 max-w-none" />
          </span>
        ))}
      </div>
      <p className="max-w-[224px] text-caption leading-5">{text}</p>
    </div>
  );
}
