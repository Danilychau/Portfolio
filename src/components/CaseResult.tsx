import { RichText } from "@/components/RichText";
import { SectionTitle } from "@/components/SectionTitle";
import type { CaseResultContent } from "@/data/types";

/**
 * Блок «Результат» (Figma 7499:3077): заголовок, через 24px —
 * «После запуска:» (14/20 Medium), через 16px — показатели через 10px.
 * Текст показателя 14/20 Regular, числа — 15/20 Medium (text-figure),
 * пояснение «(период за 1 мес)» — курсив цвета muted.
 * Показателей может не быть — тогда только текст (Кант, Figma 7572:3527).
 * Заголовок Semibold, у МТС Музыки (7525:4460) — Medium.
 */
export function CaseResult({ content }: { content: CaseResultContent }) {
  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle weight={content.titleWeight ?? "semibold"}>{content.title}</SectionTitle>

      <div className="flex flex-col gap-result">
        <p className="text-body-medium">{content.lead}</p>
        {content.items ? (
          <ul className="flex flex-col gap-result-item text-body [&_strong]:text-figure">
            {content.items.map((item, index) => (
              <li key={index}>
                <RichText value={item} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
