import { SectionTitle } from "@/components/SectionTitle";
import { TextWithList } from "@/components/TextWithList";
import type {
  CaseTaskContent,
  CaseTaskLeadContent,
  CaseTaskListContent,
  CaseTaskMetricContent,
  CaseTaskTextContent,
} from "@/data/types";

/**
 * Блок «Задача»: у idpay — подзаголовок и список, у МТС Музыки — только список,
 * у МТС Музыки «Вместе с Premium» — абзац, список и строка про метрику,
 * у Канта — абзац и список.
 */
export function CaseTask({ content }: { content: CaseTaskContent }) {
  switch (content.layout) {
    case "list":
      return <ListTask content={content} />;
    case "metric":
      return <MetricTask content={content} />;
    case "text":
      return <TextTask content={content} />;
    default:
      return <LeadTask content={content} />;
  }
}

/**
 * Маркированный список 14/20 Medium: между пунктами 12px (compact — 8px),
 * текст отступает от края на 21px.
 */
function TaskList({ items, compact = false }: { items: readonly string[]; compact?: boolean }) {
  return (
    <ul className={`flex list-disc flex-col text-body-medium ${compact ? "gap-task-item-compact" : "gap-task-item"}`}>
      {items.map((item) => (
        <li key={item} className="ms-task-marker">
          {item}
        </li>
      ))}
    </ul>
  );
}

/**
 * Заголовок Medium, через 24px — маркированный список. МТС Музыка
 * (Figma 7525:4393): два пункта через 12px; idpay. Пополнение
 * (Figma 7530:4865): три пункта через 8px.
 */
function ListTask({ content }: { content: CaseTaskListContent }) {
  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle>{content.title}</SectionTitle>
      <TaskList items={content.items} compact={content.compact} />
    </div>
  );
}

/**
 * idpay (Figma 7499:3218): заголовок Semibold, через 22px —
 * подзаголовок и маркированный список, весь текст 14/20 Medium.
 * Подзаголовок → список 24px.
 */
function LeadTask({ content }: { content: CaseTaskLeadContent }) {
  return (
    <div className="flex flex-col gap-task-heading">
      <SectionTitle weight="semibold">{content.title}</SectionTitle>

      <div className="flex flex-col gap-task">
        <p className="text-body-medium">{content.lead}</p>
        <TaskList items={content.items} />
      </div>
    </div>
  );
}

/** МТС Музыка «Вместе с Premium» (Figma 7542:8229): абзац со списком, через 24px — метрика. */
function MetricTask({ content }: { content: CaseTaskMetricContent }) {
  const { title, text, items, metric } = content;

  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle>{title}</SectionTitle>

      <div className="flex flex-col gap-task">
        <TextWithList text={text} items={items} />
        <p className="text-body-medium">{metric}</p>
      </div>
    </div>
  );
}

/**
 * Кант (Figma 7572:3516): абзац со списком, как в «Проблеме». Отступ после
 * заголовка — общие 24px (в макете этого блока 27px).
 */
function TextTask({ content }: { content: CaseTaskTextContent }) {
  const { title, text, items } = content;

  return (
    <div className="flex flex-col gap-block-heading">
      <SectionTitle>{title}</SectionTitle>
      <TextWithList text={text} items={items} spaced />
    </div>
  );
}
