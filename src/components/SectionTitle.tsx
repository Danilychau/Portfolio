/**
 * Заголовок блока кейса (Figma 7499:3003): текст 15/22 и линия 1px
 * цвета rule, которая занимает всю оставшуюся ширину, через 8px от текста.
 * Общий для всех блоков страницы кейса. Начертание по макету: Medium
 * («Контекст», «Проблема») или Semibold («Задача» и следующие блоки).
 */
export function SectionTitle({
  children,
  weight = "medium",
}: {
  children: string;
  weight?: "medium" | "semibold";
}) {
  const text = weight === "semibold" ? "text-title-semibold" : "text-title";

  return (
    <div className="flex items-center gap-block-rule">
      <h2 className={`shrink-0 whitespace-nowrap ${text}`}>{children}</h2>
      <div aria-hidden="true" className="h-px min-w-px flex-1 bg-rule" />
    </div>
  );
}
