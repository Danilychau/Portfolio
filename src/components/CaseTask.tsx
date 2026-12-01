import { SectionTitle } from "@/components/SectionTitle";
import type { CaseTaskContent } from "@/data/types";

/**
 * Блок «Задача» (Figma 7499:3218): заголовок Semibold, через 22px —
 * подзаголовок и маркированный список, весь текст 14/20 Medium.
 * Подзаголовок → список 24px, между пунктами 12px. Маркер — обычный
 * disc, текст пункта отступает от края на 21px, как в макете.
 */
export function CaseTask({ content }: { content: CaseTaskContent }) {
  return (
    <div className="flex flex-col gap-task-heading">
      <SectionTitle weight="semibold">{content.title}</SectionTitle>

      <div className="flex flex-col gap-task text-body-medium">
        <p>{content.lead}</p>
        <ul className="flex list-disc flex-col gap-task-item">
          {content.items.map((item) => (
            <li key={item} className="ms-task-marker">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
