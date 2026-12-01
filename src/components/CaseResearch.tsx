import { RichText } from "@/components/RichText";
import { SectionTitle } from "@/components/SectionTitle";
import type { CaseInsight, CaseResearchContent } from "@/data/types";

/**
 * Блок «Исследование» (Figma 7499:3008): заголовок Semibold, через 24px —
 * две карточки, пользовательские интервью, три инсайта и итоговый вывод
 * с маркерным выделением. Между крупными частями 40px.
 */
export function CaseResearch({ content }: { content: CaseResearchContent }) {
  const { title, analysis, conclusion, interviews, insights, summary } = content;

  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle weight="semibold">{title}</SectionTitle>

      <div className="flex flex-col gap-research">
        {/* Карточки по 269px через 12px; до sm — друг под другом */}
        <div className="grid gap-research-cards sm:grid-cols-2">
          <div className="flex flex-col items-start gap-research-card rounded-card bg-card-subtle p-research-card">
            <div
              aria-hidden="true"
              className="flex h-research-badge-h w-research-badge-w items-center justify-center text-card-title [background:var(--research-badge)]"
            >
              {analysis.emoji}
            </div>
            <div className="flex flex-col gap-research-text">
              <h3 className="text-body-medium">{analysis.title}</h3>
              <p className="text-body">
                <RichText value={analysis.text} />
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-research-conclusion overflow-clip rounded-card p-research-card text-on-dark [background:var(--research-conclusion-bg)] sm:h-research-card-tall">
            <h3 className="text-body-medium">{conclusion.title}</h3>
            <div className="flex flex-col gap-research-apps">
              <p className="text-body">{conclusion.text}</p>
              <ul aria-hidden="true" className="flex">
                {conclusion.apps.map((Icon, index) => (
                  <li key={index} className="relative size-app-icon not-last:-mr-app-icon-overlap">
                    {/*
                      Слот 20×20, как узел в Figma; сам SVG 21.25×21.25 со сдвигом
                      -0.625px — обводка 1.25px OUTSIDE, так её отдаёт экспорт Figma.
                      Встроенный, а не <img>: так он не мылится на дробных координатах.
                    */}
                    <Icon className="absolute -top-app-icon-stroke -left-app-icon-stroke" />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-research-interviews">
          <div className="flex flex-col gap-research-text">
            <h3 className="text-body-medium">{interviews.title}</h3>
            <p className="text-body">{interviews.text}</p>
          </div>

          <div className="flex flex-col gap-research">
            <div className="flex flex-col gap-insights">
              {insights.map((insight) => (
                <Insight key={insight.title} insight={insight} />
              ))}
            </div>

            <Summary text={summary} />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Инсайт: заголовок, под ним колонка 16px с линией 2px по центру (x = 8)
 * и через 16px — наблюдение и вывод «→», между ними 12px.
 */
function Insight({ insight }: { insight: CaseInsight }) {
  return (
    <div className="flex flex-col gap-insight">
      <h3 className="text-body-medium">{insight.title}</h3>
      <div className="flex gap-insight">
        <div aria-hidden="true" className="flex w-insight-rule shrink-0 justify-center">
          <div className="w-0.5 bg-insight-rule" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-insight-text text-body">
          <p>{insight.observation}</p>
          <p>{insight.conclusion}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Итоговый вывод (Figma 7499:3069): белый текст 14/20 Medium на мазках маркера.
 * Мазки — фон inline-текста с box-decoration-break: clone: на каждой строке
 * свои, по её длине, со сдвигом 9px влево за край текста (поле + такой же
 * отрицательный отступ, чтобы сам текст остался на месте).
 */
function Summary({ text }: { text: string }) {
  return (
    <p className="pt-summary-top pb-summary-bottom text-body-medium text-on-dark">
      <span className="-mx-marker-x box-decoration-clone px-marker-x pt-marker-top pb-marker-bottom [background:var(--research-marker)]">
        {text}
      </span>
    </p>
  );
}
