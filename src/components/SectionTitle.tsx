/**
 * Заголовок блока кейса (Figma 7499:3003): текст 15/22 Medium и линия 1px
 * цвета rule, которая занимает всю оставшуюся ширину, через 8px от текста.
 * Общий для всех блоков страницы кейса.
 */
export function SectionTitle({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-block-rule">
      <h2 className="shrink-0 text-title whitespace-nowrap">{children}</h2>
      <div aria-hidden="true" className="h-px min-w-px flex-1 bg-rule" />
    </div>
  );
}
